export const demoOrders = [
        {
            id: "ORD-001",
            date: "2024-01-15",
            status: "delivered",
            total: 45.5,
            pharmacy: "Farmacia San Juan",
            items: [
                { name: "Paracetamol 500mg", quantity: 2, price: 12.0 },
                { name: "Ibuprofeno 400mg", quantity: 1, price: 21.5 },
            ],
        },
        {
            id: "ORD-002",
            date: "2024-01-12",
            status: "pending",
            total: 78.25,
            pharmacy: "Farmacia Central",
            items: [
                { name: "Amoxicilina 500mg", quantity: 1, price: 35.0 },
                { name: "Vitamina D3", quantity: 2, price: 21.62 },
            ],
        },
        {
            id: "ORD-003",
            date: "2024-01-10",
            status: "processing",
            total: 156.75,
            pharmacy: "Farmacia del Norte",
            items: [
                { name: "Insulina Glargina", quantity: 1, price: 125.0 },
                { name: "Glucómetro", quantity: 1, price: 31.75 },
            ],
        },
        {
            id: "ORD-004",
            date: "2024-01-08",
            status: "cancelled",
            total: 23.4,
            pharmacy: "Farmacia Popular",
            items: [{ name: "Aspirina 100mg", quantity: 3, price: 23.4 }],
        },
    ]


export type DemoOrder = (typeof demoOrders)[number];
