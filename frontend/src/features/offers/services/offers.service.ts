import { api } from "../../../conf/Api";

export async function getOffers() {
  const response = await api.get("/offers");
  return response.data;
}