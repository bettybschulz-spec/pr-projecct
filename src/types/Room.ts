export interface Room {
  id: string;
  name: string;
  species: 'Mouse' | 'Rats' | 'Big Rats' | 'Hamster' | 'Gerbils';
}

export const ROOMS: Room[] = [
  { id: '124', name: '124 Mouse', species: 'Mouse' },
  { id: '125', name: '125 Rats', species: 'Rats' },
  { id: '128', name: '128 Big Rats', species: 'Big Rats' },
  { id: '1217', name: '1217 Hamster', species: 'Hamster' },
  { id: '126', name: '126 Gerbils', species: 'Gerbils' }
];

export const getRoomById = (roomId: string): Room | undefined => {
  return ROOMS.find(room => room.id === roomId);
};

export const getRoomsBySpecies = (species: string): Room[] => {
  return ROOMS.filter(room => room.species === species);
};