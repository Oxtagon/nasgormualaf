export type Category = "nasi" | "mie" | "kwetiau" | "minuman" | "tambahan";

export type MenuItem = {
  id: string;
  name: string;
  category: Category;
  price: number;
  isAvailable: boolean;
};

export type OrderLine = {
  menuId: string;
  name: string;
  price: number;
  qty: number;
};

export type PaymentMethod = "qris" | "cash";

export type Order = {
  id: string;
  orderNo: number;
  customerName: string;
  lines: OrderLine[];
  total: number;
  method: PaymentMethod;
  status: "waiting" | "done";
};

export type CashEntry = {
  id: string;
  type: "in" | "out";
  category: string;
  amount: number;
  note: string;
  date: string;
};
