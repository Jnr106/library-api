import { Test, TestingModule } from '@nestjs/testing';
import { BorrowRequestsService } from './borrow-requests.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { vi } from 'vitest';

describe('BorrowRequestsService', () => {
  let service: BorrowRequestsService;

  const mockPrismaService = {
    book: {
      findUnique: vi.fn(),
    },
    borrowRequest: {
      create: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BorrowRequestsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<BorrowRequestsService>(BorrowRequestsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});