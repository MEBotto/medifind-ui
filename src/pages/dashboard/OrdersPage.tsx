import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Package } from "lucide-react"

import { OrderCard } from "@/features/orders/components/OrderCard"
import { demoOrders } from "@/features/orders/demoOrders"

const OrdersPage = () => {
    const [searchTerm, setSearchTerm] = useState("")
    const [statusFilter, setStatusFilter] = useState("all")

    const filteredOrders = demoOrders.filter((order) => {
        const matchesSearch =
            order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.pharmacy.toLowerCase().includes(searchTerm.toLowerCase())
        const matchesStatus = statusFilter === "all" || order.status === statusFilter
        return matchesSearch && matchesStatus
    })

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
                <div>
                    <h1 className="text-3xl font-bold text-sky-800">Mis Pedidos</h1>
                    <p className="text-sky-600">Gestiona y revisa el historial de tus pedidos</p>
                </div>
            </div>

            {/* Filters */}
            <Card className="bg-linear-to-br from-sky-50 to-sky-100 border-sky-200">
                <CardContent className="p-6">
                    <div className="flex flex-col space-y-4 md:flex-row md:items-center md:space-y-0 md:space-x-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-sky-600 w-4 h-4" />
                            <Input
                                placeholder="Buscar por ID de pedido o farmacia..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 bg-white/70 border-sky-200 text-sky-800 placeholder:text-sky-500"
                            />
                        </div>
                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                            <SelectTrigger className="w-full md:w-48 bg-white/70 border-sky-200 text-sky-800">
                                <SelectValue placeholder="Estado del pedido" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Todos los estados</SelectItem>
                                <SelectItem value="pending">Pendiente</SelectItem>
                                <SelectItem value="processing">Procesando</SelectItem>
                                <SelectItem value="delivered">Entregado</SelectItem>
                                <SelectItem value="cancelled">Cancelado</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* Orders List */}
            <div className="space-y-4">
                {filteredOrders.map((order) => <OrderCard key={order.id} order={order} />)}
            </div>

            {filteredOrders.length === 0 && (
                <Card className="bg-linear-to-br from-sky-50 to-sky-100 border-sky-200">
                    <CardContent className="p-12 text-center">
                        <Package className="w-16 h-16 text-sky-400 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-sky-800 mb-2">No se encontraron pedidos</h3>
                        <p className="text-sky-600">
                            {searchTerm || statusFilter !== "all"
                                ? "Intenta ajustar los filtros de búsqueda"
                                : "Aún no has realizado ningún pedido"}
                        </p>
                    </CardContent>
                </Card>
            )}
        </div>
    )
}

export default OrdersPage