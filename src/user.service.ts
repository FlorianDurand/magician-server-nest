import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from './user/schemas/user.schema';
import { CreateUserDto } from './user/dto/create-user.dto';

@Injectable()
export class UserService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async create(createUserDto: CreateUserDto): Promise<UserDocument> {
    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(createUserDto.password, salt);
    const createdUser = new this.userModel({
      email: createUserDto.email,
      pseudo: createUserDto.pseudo,
      password: hashedPassword,
    });
    return createdUser.save();
  }

  async findOneByEmail(email: string): Promise<UserDocument | undefined> {
    const user = await this.userModel.findOne({ email }).select('+password').exec();
    return user ?? undefined;
  }

  async findOneByPseudo(pseudo: string): Promise<UserDocument | undefined> {
    const user = await this.userModel.findOne({ pseudo }).exec();
    return user ?? undefined;
  }
}
