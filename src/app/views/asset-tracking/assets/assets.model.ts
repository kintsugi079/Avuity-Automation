export interface AssetVM {
  id: string;
  name: string;
  type: string;
  typeId: string;
}

export interface Asset {
  assetId: string;
  assetName: string;
  assetTypeId: string;
  areaId: string | null;
  assetTypeName: string;
}

export interface AssetType {
  assetTypeId: string;
  assetTypeName: string;
}

export interface FilterParams {
  id?: string;
  name?: string;
  typeId?: string;
}
