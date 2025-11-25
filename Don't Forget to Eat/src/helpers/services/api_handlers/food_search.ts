

import type {FoodSearchItem } from "../usda_fdc";
import {processFoodSearch} from './handle_request'

// Search the USDA FDC API for foods matching a query
export const searchFoods = (
  query: string,
  pageSize: number = 20,
  pageNumber: number = 1,
  dataType?: string[]
): Promise<FoodSearchItem[]> => {
  return processFoodSearch(query, pageSize, pageNumber, dataType);
}
