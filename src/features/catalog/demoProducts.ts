export const demoProducts = [
        {
            id: "PROD-001",
            name: "Paracetamol",
            description: "Tableta de Paracetamol Sanofi 500mg x 8 comprimidos recubiertos",
            dosage: 500,
            magnitude: "mg",
            format: "Comprimidos",
            laboratory: "Sanofi",
            pharmacy: "Central",
            category: "Medicamento",
            quantity: 10,
            price: 4500,
            img: "../../src/images/EmpoleonPlaymatMayorRes.png"
        },
        {
            id: "PROD-002",
            name: "Ibuprofeno",
            description: "Tableta de Ibuprofeno Bayer 400mg x 10 comprimidos recubiertos",
            dosage: 400,
            magnitude: "mg",
            format: "Comprimidos",
            laboratory: "Bayer",
            pharmacy: "Fenix",
            category: "Medicamento",
            quantity: 5,
            price: 6000,
            img: "../../src/images/EmpoleonPlaymatMayorRes.png"
        },
        {
            id: "PROD-003",
            name: "Crema Hidratante",
            description: "Crema hidratante Natura x 250 ml",
            dosage: 250,
            magnitude: "ml",
            format: "Crema",
            laboratory: "Natura",
            pharmacy: "Savio",
            category: "Cosmético",
            quantity: 15,
            price: 36000.0,
            img: "../../src/images/EmpoleonPlaymatMayorRes.png"
        },
        {
            id: "PROD-004",
            name: "Vitamina D3",
            description: "Vitamina D3 Pfizer ampolla de vidrio bebible x 1000ml",
            dosage: 1000,
            magnitude: "ml",
            format: "Ampolla",
            laboratory: "Pfizer",
            pharmacy: "Santa Teresita",
            category: "Medicamento",
            quantity: 20,
            price: 16000,
            img: "../../src/images/EmpoleonPlaymatMayorRes.png"
        },
    ];
export type DemoProduct = (typeof demoProducts)[number];
