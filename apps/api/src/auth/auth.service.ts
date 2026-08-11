import { randomUUID } from "node:crypto";
import { Injectable } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import type { GuestSession, GuestUser } from "@nexa/contracts";

@Injectable()
export class AuthService {
  constructor(private readonly jwtService: JwtService) {}

  async createGuestSession(): Promise<GuestSession> {
    const user: GuestUser = {
      id: randomUUID(),
      name: "Guest Collaborator",
      initials: "GC"
    };
    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      name: user.name,
      role: "guest"
    });
    return { accessToken, user };
  }
}
