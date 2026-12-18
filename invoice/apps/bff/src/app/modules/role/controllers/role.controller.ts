import { TCP_SERVICES } from '@common/configuration/tcp.config';
import { TCP_REQUEST_MESSAGE } from '@common/constants/enum/tcp-request-message.enum';
import { Authorization } from '@common/decorators/authorizer.decorator';
import { ProcessId } from '@common/decorators/processId.decorator';
import { ResponseDto } from '@common/interfaces/gateway/response.interface';
import { TcpClient } from '@common/interfaces/tcp/common/tcp-client.interface';
import { Controller, Get, Inject } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { map } from 'rxjs';

@ApiTags('Role')
@Controller('role')
export class RoleController {
  constructor(@Inject(TCP_SERVICES.USER_ACCESS_SERVICE) private readonly userAccessClient: TcpClient) {}

  @Get()
  @ApiOkResponse({ type: ResponseDto })
  @ApiOperation({ summary: 'Get all roles' })
  @Authorization({ secured: false })
  getAll(@ProcessId() processId: string) {
    return this.userAccessClient
      .send(TCP_REQUEST_MESSAGE.ROLE.GET_ALL, { processId })
      .pipe(map((data) => new ResponseDto(data)));
  }
}
