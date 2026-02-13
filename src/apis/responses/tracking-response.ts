export type TrackingItem = {
  id: string;
  channel: number;
  date: string;
  correlationId: string;
  type: string;
  status: string;
  description: string;
  client: string;
  data: {
    content: any;
    request: any;
    level: string | number;
    exception: string | null;
    timestamp: string;
  };
  source: string;
};

export type TrackingResponse = {
  msg: string;
  res: {
    items: TrackingItem[];
    totalCount: number;
    pageSize: number;
    pageNumber: number;
    totalPages: number;
  };
};
