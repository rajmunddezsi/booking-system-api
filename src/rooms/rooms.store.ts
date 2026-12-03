type Room = {
  id: string;
  name: string;
  capacity: number;
};

type RoomBodyType = {
  name: string;
  capacity: number;
};

const rooms: Room[] = [
  {
    id: "room-101",
    name: "Conference Room",
    capacity: 8,
  },
  {
    id: "room-102",
    name: "Meeting Room",
    capacity: 4,
  },
  {
    id: "room-103",
    name: "Training Room",
    capacity: 16,
  },
];

export { rooms, type Room, type RoomBodyType };
