export type FloorItemResponse = {
  id: number;
  name: string;
  order_index: number;
  image: string | null;
};

export type CreateFloorRequest = {
  name: string;
};

export type CreateFloorResponse = {
  id: number;
  name: string;
  order_index: number;
  image: string | null;
};

export type RenameFloorResponse = {
  name: string;
};

export type DeleteFloorResponse = {
  message: string;
};

export type UpdateFloorOrderRequest = Array<{
  id: number;
  order_index: number;
}>;

export type UpdateFloorOrderResponse = {
  message: string;
};

export type UpdateFloorImageResponse = {
  image: string;
};
