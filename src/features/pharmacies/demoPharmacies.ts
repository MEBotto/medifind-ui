export interface DemoPharmacy {
        id: number
        name: string
        address: string
        phone: string
        hours: string
        status: "abierto" | "cerrado"
        rating: number
        distance: string
        isFavorite: boolean
    }

export const demoPharmacies: DemoPharmacy[] = [
        {
            id: 1,
            name: "Farmacia San Juan",
            address: "Av. Corrientes 1234, CABA",
            phone: "+54 11 4567-8901",
            hours: "Lun-Dom 8:00-22:00",
            status: "abierto",
            rating: 4.8,
            distance: "0.5 km",
            isFavorite: true,
        },
        {
            id: 2,
            name: "Farmacia Central",
            address: "Av. Santa Fe 2567, CABA",
            phone: "+54 11 4567-8902",
            hours: "Lun-Sab 9:00-21:00",
            status: "cerrado",
            rating: 4.5,
            distance: "1.2 km",
            isFavorite: false,
        },
        {
            id: 3,
            name: "Farmacia del Pueblo",
            address: "Av. Rivadavia 3456, CABA",
            phone: "+54 11 4567-8903",
            hours: "Lun-Dom 24hs",
            status: "abierto",
            rating: 4.7,
            distance: "0.8 km",
            isFavorite: true,
        },
        {
            id: 4,
            name: "Farmacia Norte",
            address: "Av. Cabildo 1890, CABA",
            phone: "+54 11 4567-8904",
            hours: "Lun-Vie 8:00-20:00",
            status: "abierto",
            rating: 4.3,
            distance: "2.1 km",
            isFavorite: false,
        },
        {
            id: 5,
            name: "Farmacia Sur",
            address: "Av. San Juan 1567, CABA",
            phone: "+54 11 4567-8905",
            hours: "Lun-Dom 7:00-23:00",
            status: "cerrado",
            rating: 4.6,
            distance: "1.5 km",
            isFavorite: false,
        },
        {
            id: 6,
            name: "Farmacia Express",
            address: "Av. Callao 987, CABA",
            phone: "+54 11 4567-8906",
            hours: "Lun-Dom 24hs",
            status: "abierto",
            rating: 4.9,
            distance: "0.3 km",
            isFavorite: true,
        },
    ]

