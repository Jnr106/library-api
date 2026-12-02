
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto.js';
import { BorrowStatus } from '@prisma/client';
import { calculateFine } from './fine-calculator.js';

@Injectable()
export class BorrowRequestsService {
  constructor(private prisma: PrismaService) {}

  // Patron submits a request for a book
  async create(userId: number, dto: CreateBorrowRequestDto) {
    const book = await this.prisma.book.findUnique({
      where: { id: dto.bookId },
    });

    if (!book) {
      throw new NotFoundException('Book not found');
    }

    return this.prisma.borrowRequest.create({
      data: {
        userId,
        bookId: book.id,
        bookTitle: book.title,
        bookAuthor: book.author,
      },
      include: {
        book: true,
      },
    });
  }

  // Patron views their own requests
  async findMine(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include: {
        book: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // Librarian views all requests
  async findAll() {
    return this.prisma.borrowRequest.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        book: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // Librarian updates request status
  async updateStatus(id: number, dto: UpdateBorrowRequestDto) {
    const request = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });

    if (!request) {
      throw new NotFoundException('Borrow request not found');
    }

    if (request.status === BorrowStatus.RETURNED) {
      throw new BadRequestException(
        'This book has already been returned',
      );
    }

    const updateData: {
      status: BorrowStatus;
      dueDate?: Date;
      returnDate?: Date;
      fineAmount?: number;
    } = {
      status: dto.status,
    };

    if (dto.dueDate) {
      updateData.dueDate = new Date(dto.dueDate);
    }

    if (
      dto.status === BorrowStatus.BORROWED &&
      !request.dueDate &&
      !dto.dueDate
    ) {
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 14);
      updateData.dueDate = dueDate;
    }

    if (dto.status === BorrowStatus.RETURNED) {
      const returnDate = new Date();

      updateData.returnDate = returnDate;
      updateData.fineAmount = request.dueDate
        ? calculateFine(request.dueDate, returnDate)
        : 0;
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data: updateData,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        book: true,
      },
    });
  }
}
