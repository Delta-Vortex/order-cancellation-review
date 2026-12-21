export interface Order {
  id: string;
  customerId: string;
  productId: string;
  quantity: number;
  status: 'pending' | 'paid' | 'packed'
    | 'shipped' | 'cancelled';
}
