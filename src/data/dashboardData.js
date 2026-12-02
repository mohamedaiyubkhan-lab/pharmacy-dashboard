export const stats = [
  {
    title: "Total Medicines",
    value: "1,250",
    change: "+12%",
    icon: "pill",
    color: "green",
  },
  {
    title: "Available Stock",
    value: "980",
    change: "+8%",
    icon: "package",
    color: "blue",
  },
  {
    title: "Low Stock Alerts",
    value: "18",
    change: "Needs attention",
    icon: "alert",
    color: "orange",
  },
  {
    title: "Expired Medicines",
    value: "05",
    change: "Check immediately",
    icon: "calendar",
    color: "red",
  },
];

export const medicines = [
  {
    id: 1,
    name: "Paracetamol 500mg",
    category: "Tablet",
    stock: 250,
    price: "₹25",
    status: "In Stock",
  },
  {
    id: 2,
    name: "Amoxicillin 250mg",
    category: "Capsule",
    stock: 15,
    price: "₹85",
    status: "Low Stock",
  },
  {
    id: 3,
    name: "Cetirizine 10mg",
    category: "Tablet",
    stock: 120,
    price: "₹35",
    status: "In Stock",
  },
  {
    id: 4,
    name: "Cough Syrup",
    category: "Syrup",
    stock: 0,
    price: "₹95",
    status: "Out of Stock",
  },
  {
    id: 5,
    name: "Vitamin C",
    category: "Tablet",
    stock: 8,
    price: "₹60",
    status: "Low Stock",
  },
];

export const salesData = [
  { day: "Mon", sales: 4500 },
  { day: "Tue", sales: 6200 },
  { day: "Wed", sales: 5200 },
  { day: "Thu", sales: 7800 },
  { day: "Fri", sales: 6800 },
  { day: "Sat", sales: 9000 },
  { day: "Sun", sales: 7500 },
];

export const recentSales = [
  {
    id: "ORD001",
    customer: "Arun Kumar",
    medicine: "Paracetamol",
    amount: "₹250",
    status: "Completed",
  },
  {
    id: "ORD002",
    customer: "Priya",
    medicine: "Amoxicillin",
    amount: "₹450",
    status: "Completed",
  },
  {
    id: "ORD003",
    customer: "Rahul",
    medicine: "Vitamin C",
    amount: "₹180",
    status: "Pending",
  },
];