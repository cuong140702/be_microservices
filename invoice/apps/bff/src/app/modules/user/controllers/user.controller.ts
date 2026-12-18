import { TCP_SERVICES } from '@common/configuration/tcp.config';
import { ResponseDto } from '@common/interfaces/gateway/response.interface';
import { TcpClient } from '@common/interfaces/tcp/common/tcp-client.interface';
import { Body, Controller, Get, Inject, Param, Patch, Post } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CreateUserRequestDto,
  CreateUserRequestSchema,
  UpdateUserRolesRequestDto,
  UpdateUserRolesRequestSchema,
} from '@common/interfaces/gateway/user';
import { ProcessId } from '@common/decorators/processId.decorator';
import { CreateUserTcpRequest, UpdateUserRolesTcpRequest } from '@common/interfaces/tcp/user';
import { TCP_REQUEST_MESSAGE } from '@common/constants/enum/tcp-request-message.enum';
import { map } from 'rxjs';
import { Authorization } from '@common/decorators/authorizer.decorator';
import { Permissions } from '@common/decorators/permission.decorator';
import { PERMISSION } from '@common/constants/enum/role.enum';
import { UserData } from '@common/decorators/userData.decorator';
import { AuthorizedMetadata } from '@common/interfaces/tcp/authorizer';

@ApiTags('User')
@Controller('user')
export class UserController {
  constructor(@Inject(TCP_SERVICES.USER_ACCESS_SERVICE) private readonly userAccessClient: TcpClient) {}

  @Post()
  @ApiOkResponse({
    type: ResponseDto<string>,
  })
  @ApiOperation({
    summary: 'Create a new user',
  })
  @Authorization({ secured: false })
  create(@Body({ schema: CreateUserRequestSchema }) body: CreateUserRequestDto, @ProcessId() processId: string) {
    return this.userAccessClient
      .send<string, CreateUserTcpRequest>(TCP_REQUEST_MESSAGE.USER.CREATE, {
        data: body,
        processId,
      })
      .pipe(map((data) => new ResponseDto(data)));
  }

  @Get('me')
  @ApiOkResponse({ type: ResponseDto })
  @ApiOperation({ summary: 'Get current authenticated user and permissions' })
  @Authorization({ secured: true })
  getMe(@UserData() userData: AuthorizedMetadata) {
    return new ResponseDto({
      data: {
        userId: userData.userId,
        user: userData.user,
        permissions: userData.permissions ?? [],
      },
    });
  }

  @Get()
  @ApiOkResponse({ type: ResponseDto })
  @ApiOperation({ summary: 'Get all users with roles' })
  @Authorization({ secured: true })
  @Permissions([PERMISSION.USER_GET_ALL])
  getAll(@ProcessId() processId: string) {
    return this.userAccessClient
      .send(TCP_REQUEST_MESSAGE.USER.GET_ALL, { processId })
      .pipe(map((data) => new ResponseDto(data)));
  }

  @Patch(':id/roles')
  @ApiOkResponse({ type: ResponseDto })
  @ApiOperation({ summary: 'Update user roles' })
  @Authorization({ secured: true })
  @Permissions([PERMISSION.USER_UPDATE])
  updateRoles(
    @Param('id') id: string,
    @Body({ schema: UpdateUserRolesRequestSchema }) body: UpdateUserRolesRequestDto,
    @ProcessId() processId: string,
  ) {
    return this.userAccessClient
      .send<unknown, UpdateUserRolesTcpRequest>(TCP_REQUEST_MESSAGE.USER.UPDATE_ROLES, {
        data: { id, roles: body.roles },
        processId,
      })
      .pipe(map((data) => new ResponseDto(data)));
  }
}
