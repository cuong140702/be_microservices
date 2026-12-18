import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ProductRepository } from '../repositories/product.repository';
import { CreateProductTcpRequest, UpdateProductTcpRequest } from '@common/interfaces/tcp/product';

@Injectable()
export class ProductService {
  constructor(private readonly productRepository: ProductRepository) {}

  async create(data: CreateProductTcpRequest) {
    const { sku, name } = data;

    const exists = await this.productRepository.exists(sku, name);
    if (exists) {
      throw new BadRequestException('Product already exists');
    }

    return this.productRepository.create(data);
  }

  getList() {
    return this.productRepository.findAll();
  }

  async getById(id: number) {
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new NotFoundException(`Product #${id} not found`);
    }
    return product;
  }

  async updateById({ id, data }: UpdateProductTcpRequest) {
    await this.getById(id);
    return this.productRepository.update(id, data);
  }

  async deleteById(id: number) {
    await this.getById(id);
    await this.productRepository.remove(id);
  }
}
