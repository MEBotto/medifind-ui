import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Package, Clock, CheckCircle, XCircle, Eye, Download } from "lucide-react";
import type { DemoOrder } from "@/features/orders/demoOrders";

    const statusConfig = {
        pending: { label: "Pendiente", color: "bg-yellow-500", icon: Clock },
        processing: { label: "Procesando", color: "bg-blue-500", icon: Package },
        delivered: { label: "Entregado", color: "bg-green-500", icon: CheckCircle },
        cancelled: { label: "Cancelado", color: "bg-red-500", icon: XCircle },
    }

export function OrderCard({ order }: { order: DemoOrder }) {
  const statusInfo = statusConfig[order.status as keyof typeof statusConfig];
  const StatusIcon = statusInfo.icon;
  return (
    <Card
                            className="bg-linear-to-br from-sky-50 to-sky-100 border-sky-200 hover:shadow-lg transition-all duration-200"
                        >
                            <CardHeader className="pb-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <div className="flex items-center space-x-2">
                                            <Package className="w-5 h-5 text-sky-700" />
                                            <CardTitle className="text-lg text-sky-800">{order.id}</CardTitle>
                                        </div>
                                        <Badge className={`${statusInfo.color} text-white`}>
                                            <StatusIcon className="w-3 h-3 mr-1" />
                                            {statusInfo.label}
                                        </Badge>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm text-sky-600">{order.date}</p>
                                        <p className="text-lg font-semibold text-sky-800">${order.total.toFixed(2)}</p>
                                    </div>
                                </div>
                                <CardDescription className="text-sky-600">{order.pharmacy}</CardDescription>
                            </CardHeader>
                            <CardContent className="pt-0">
                                <div className="space-y-3">
                                    <div className="space-y-2">
                                        {order.items.map((item, index) => (
                                            <div
                                                key={index}
                                                className="flex items-center justify-between py-2 border-b border-sky-200/50 last:border-0"
                                            >
                                                <div className="flex items-center space-x-3">
                                                    <div className="w-8 h-8 bg-sky-200 rounded-lg flex items-center justify-center">
                                                        <Package className="w-4 h-4 text-sky-700" />
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-sky-800">{item.name}</p>
                                                        <p className="text-sm text-sky-600">Cantidad: {item.quantity}</p>
                                                    </div>
                                                </div>
                                                <p className="font-semibold text-sky-800">${item.price.toFixed(2)}</p>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="flex items-center justify-between pt-3">
                                        <div className="flex space-x-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="border-sky-300 hover:bg-sky-200 bg-white/50 text-sky-700"
                                            >
                                                <Eye className="w-4 h-4 mr-2" />
                                                Ver Detalles
                                            </Button>
                                            {order.status === "delivered" && (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="border-sky-300 hover:bg-sky-200 bg-white/50 text-sky-700"
                                                >
                                                    <Download className="w-4 h-4 mr-2" />
                                                    Descargar Factura
                                                </Button>
                                            )}
                                        </div>
                                        {order.status === "pending" && (
                                            <Button variant="destructive" size="sm">
                                                Cancelar Pedido
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
  );
}
