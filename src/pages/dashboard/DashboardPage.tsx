import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { useState } from "react"
import { useOutletContext } from "react-router-dom"

import { ProductCard } from "@/features/catalog/components/ProductCard";
import { demoProducts } from "@/features/catalog/demoProducts";

type OutletContextType = {
    handleAddToCart: () => void;
};



const DashboardPage = () => {

    const { handleAddToCart } = useOutletContext<OutletContextType>();

    const [searchTerm, setSearchTerm] = useState("")

    const filteredProducts = demoProducts.filter((p) => {
        return (
            p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.laboratory.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.format.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.pharmacy.toLowerCase().includes(searchTerm.toLowerCase())
        )
    })


    return (
        <div className="space-y-8">
            <div className="bg-linear-to-r from-sky-400 to-sky-500/80 rounded-xl p-8 text-white">
                <h1 className="text-3xl font-bold mb-2">Bienvenido a MediFind</h1>
                <p className="text-sky-100 text-lg">Encuentra medicamentos y farmacias cerca de ti</p>

                <div className="mt-6 max-w-md">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-sky-200 w-5 h-5" />
                        <Input
                            placeholder="Buscar medicamentos, cosméticos y más..."
                            className="pl-10 bg-white/20 border-white/30 text-white placeholder:text-sky-200 focus:bg-white/30"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </div>
            <div className="grid grid-cols-1 min-[760px]:grid-cols-2 lg:grid-cols-3 min-[1400px]:grid-cols-4! gap-6">
                {filteredProducts.map((product) => (
                    <ProductCard key={product.id} product={product} handleAddToCart={handleAddToCart} />

                ))}
            </div>
        </div>
    );
};

export default DashboardPage;