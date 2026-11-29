

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"
import { PharmacyCard } from "@/features/pharmacies/components/PharmacyCard"
import { demoPharmacies } from "@/features/pharmacies/demoPharmacies"


const PharmaciesPage = () => {
    const [searchTerm, setSearchTerm] = useState("")
    const [pharmacies, setPharmacies] = useState(demoPharmacies)

    const toggleFavorite = (id: number) => {
        setPharmacies((prev) =>
            prev.map((pharmacy) => (pharmacy.id === id ? { ...pharmacy, isFavorite: !pharmacy.isFavorite } : pharmacy)),
        )
    }

    const filteredPharmacies = pharmacies.filter(
        (pharmacy) =>
            pharmacy.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            pharmacy.address.toLowerCase().includes(searchTerm.toLowerCase()),
    )

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Farmacias</h1>
                    <p className="text-muted-foreground">Encuentra farmacias cerca de tu ubicación</p>
                </div>

                {/* Search */}
                <div className="relative w-full sm:w-120">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input
                        placeholder="Buscar farmacias..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 bg-card border-sky-200 focus:border-sky-400 text-lg!"
                    />
                </div>
            </div>

            {/* Pharmacy Grid */}
            <div className="grid grid-cols-1 min-[940px]:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPharmacies.map((pharmacy) => (
                    <PharmacyCard key={pharmacy.id} pharmacy={pharmacy} toggleFavorite={toggleFavorite} />
                ))}
            </div>

            {/* No Results */}
            {filteredPharmacies.length === 0 && (
                <div className="text-center py-12">
                    <div className="w-16 h-16 bg-sky-100 dark:bg-sky-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Search className="w-8 h-8 text-sky-500 dark:text-sky-400" />
                    </div>
                    <h3 className="text-xl font-semibold text-sky-900 dark:text-sky-100 mb-2">No se encontraron farmacias</h3>
                    <p className="text-sky-600 dark:text-sky-400">Intenta con otros términos de búsqueda</p>
                </div>
            )}
        </div>
    )
}


export default PharmaciesPage