import { apiClient } from "../http/apiClient";
import type {
  CreateFloorRequest,
  CreateFloorResponse,
  DeleteFloorResponse,
  FloorItemResponse,
  RenameFloorResponse,
  UpdateFloorImageResponse,
  UpdateFloorOrderRequest,
  UpdateFloorOrderResponse,
} from "./floor.types";

export async function getFloors() {
  const response = await apiClient.get<FloorItemResponse[]>("/floor");
  return response.data;
}

export async function createFloor(request: CreateFloorRequest) {
  const response = await apiClient.post<CreateFloorResponse>("/floor", request);
  return response.data;
}

export async function renameFloor(floorId: number, name: string) {
  const response = await apiClient.patch<RenameFloorResponse>(`/floor/${floorId}`, undefined, {
    params: { name },
  });
  return response.data;
}

export async function deleteFloor(floorId: number) {
  const response = await apiClient.delete<DeleteFloorResponse>(`/floor/${floorId}`);
  return response.data;
}

export async function updateFloorOrder(request: UpdateFloorOrderRequest) {
  const response = await apiClient.put<UpdateFloorOrderResponse>("/floor/order", request);
  return response.data;
}

export async function updateFloorImage(floorId: number, image: File) {
  const formData = new FormData();
  formData.append("image", image);

  const response = await apiClient.post<UpdateFloorImageResponse>(
    `/floor/${floorId}/image`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    },
  );
  return response.data;
}
