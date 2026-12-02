
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, dto: CreateBookingDto) {
    // Validate booking time
    if (dto.endTime <= dto.startTime) {
      throw new BadRequestException(
        'End time must be later than start time',
      );
    }

    // Check that the requested space exists
    const space = await this.prisma.space.findUnique({
      where: { id: dto.spaceId },
    });

    if (!space) {
      throw new NotFoundException('Library space not found');
    }

    // Convert the date to UTC midnight for the database date field
    const bookingDate = new Date(`${dto.date}T00:00:00.000Z`);

    // Check for overlapping confirmed bookings
    const conflict = await this.prisma.booking.findFirst({
      where: {
        spaceId: dto.spaceId,
        date: bookingDate,
        status: 'CONFIRMED',
        startTime: {
          lt: dto.endTime,
        },
        endTime: {
          gt: dto.startTime,
        },
      },
    });

    if (conflict) {
      throw new ConflictException(
        'This space is already booked for that time',
      );
    }

    // Create the booking
    return this.prisma.booking.create({
      data: {
        userId,
        spaceId: dto.spaceId,
        date: bookingDate,
        startTime: dto.startTime,
        endTime: dto.endTime,
      },
      include: {
        space: true,
      },
    });
  }

  // Return all bookings for librarian administration
  async findAll() {
    return this.prisma.booking.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        space: true,
      },
      orderBy: {
        date: 'asc',
      },
    });
  }
}
