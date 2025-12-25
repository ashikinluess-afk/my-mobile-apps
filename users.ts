import { User } from '@/types';

export const users: User[] = [
  {
    id: 'manager-1',
    email: 'manager@petronas.com.my',
    name: 'Ahmad Zainuddin',
    role: 'manager',
    assignedStateIds: [],
  },
  {
    id: 'staff-1',
    email: 'staff.johor@petronas.com.my',
    name: 'Siti Aminah',
    role: 'staff',
    assignedStateIds: ['johor'],
  },
  {
    id: 'staff-3',
    email: 'staff.terengganu@petronas.com.my',
    name: 'Muhammad Hafiz',
    role: 'staff',
    assignedStateIds: ['terengganu'],
  },
  {
    id: 'staff-4',
    email: 'staff.sarawak@petronas.com.my',
    name: 'Raj Kumar',
    role: 'staff',
    assignedStateIds: ['sarawak'],
  },
  {
    id: 'staff-5',
    email: 'staff.pahang@petronas.com.my',
    name: 'Tan Wei Ling',
    role: 'staff',
    assignedStateIds: ['pahang'],
  },
  {
    id: 'staff-6',
    email: 'staff.sabah@petronas.com.my',
    name: 'Diana Lim',
    role: 'staff',
    assignedStateIds: ['sabah'],
  },
  {
    id: 'staff-7',
    email: 'staff.kedah@petronas.com.my',
    name: 'Azman Ibrahim',
    role: 'staff',
    assignedStateIds: ['kedah'],
  },
];
