export type RegionId = 'sole' | 'upper' | 'accent';

export type CustomizationLayer =
  | {
      id: string;
      kind: 'color';
      regionId: RegionId;
      visible: boolean;
      label: string;
      hex: string;
    }
  | {
      id: string;
      kind: 'pattern';
      regionId: RegionId;
      visible: boolean;
      label: string;
      patternId: 'p1' | 'p2' | 'p3';
    }
  | {
      id: string;
      kind: 'image';
      regionId: RegionId;
      visible: boolean;
      label: string;
      dataUrl: string;
      sourceFileName: string;
    }
  | {
      id: string;
      kind: 'text';
      regionId: RegionId;
      visible: boolean;
      label: string;
      content: string;
      fontSizePx: number;
      position: { u: number; v: number };
      rotationDeg: number;
    };

export interface OrderPayload {
  layers: CustomizationLayer[];
  totalUsd: number;
  currency: 'USD';
}
