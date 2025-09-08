import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UserService } from './user.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UserDocument } from './user/schemas/user.schema';
import { CreateUserDto } from './user/dto/create-user.dto';

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
  ) {}

  async validateUser(
    email: string,
    pass: string,
  ): Promise<Pick<UserDocument, 'email' | '_id' | 'pseudo'> | null> {
    const user = await this.userService.findOneByEmail(email);
    if (user && (await bcrypt.compare(pass, user.password))) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password, ...result } = user.toObject();
      return result as Pick<UserDocument, 'email' | '_id' | 'pseudo'>;
    }
    return null;
  }

  login(user: Pick<UserDocument, 'email' | '_id' | 'pseudo'>) {
    const payload = { email: user.email, sub: user._id, pseudo: user.pseudo };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }

  async register(
    createUserDto: CreateUserDto,
  ): Promise<{ access_token: string }> {
    const existingUserByEmail = await this.userService.findOneByEmail(
      createUserDto.email,
    );
    if (existingUserByEmail) {
      throw new UnauthorizedException('Email already exists');
    }

    const existingUserByPseudo = await this.userService.findOneByPseudo(
      createUserDto.pseudo,
    );
    if (existingUserByPseudo) {
      throw new UnauthorizedException('Pseudo already exists');
    }

    const newUser = await this.userService.create(createUserDto);
    return this.login({
      email: newUser.email,
      _id: newUser._id,
      pseudo: newUser.pseudo,
    });
  }
}
