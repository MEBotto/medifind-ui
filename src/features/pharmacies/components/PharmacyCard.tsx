import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Heart, MapPin, Clock, Phone, Star } from "lucide-react";
import type { DemoPharmacy } from "@/features/pharmacies/demoPharmacies";

export function PharmacyCard({ pharmacy, toggleFavorite }: { pharmacy: DemoPharmacy; toggleFavorite: (id: number) => void }) {
  return (
    <Card
                        className="bg-linear-to-br from-sky-50 to-sky-100 dark:from-sky-900/20 dark:to-sky-800/20 hover:from-sky-100 hover:to-sky-200 dark:hover:from-sky-800/30 dark:hover:to-sky-700/30 transition-all duration-200 hover:shadow-lg border-sky-200 dark:border-sky-700"
                    >
                        <CardContent className="p-6">
                            {/* Header with Heart Icon and Status */}
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center space-x-3">
                                    <div className="w-12 h-12 bg-sky-200 dark:bg-sky-800 rounded-full flex items-center justify-center">
                                        <Heart
                                            className={`w-6 h-6 cursor-pointer transition-colors ${pharmacy.isFavorite
                                                ? "text-sky-600 fill-sky-600 dark:text-sky-400 dark:fill-sky-400"
                                                : "text-sky-400 hover:text-sky-600 dark:text-sky-500 dark:hover:text-sky-400"
                                                }`}
                                            onClick={() => toggleFavorite(pharmacy.id)}
                                        />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-sky-900 dark:text-sky-100 text-lg">{pharmacy.name}</h3>
                                        <div className="flex items-center space-x-1">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <Star
                                                    key={star}
                                                    className={`w-3 h-3 ${star <= Math.floor(pharmacy.rating)
                                                        ? "fill-amber-400 text-amber-400"
                                                        : "text-sky-300 dark:text-sky-600"
                                                        }`}
                                                />
                                            ))}
                                            <span className="text-sm text-sky-600 dark:text-sky-400 ml-1">({pharmacy.rating})</span>
                                        </div>
                                    </div>
                                </div>
                                <Badge
                                    variant="secondary"
                                    className={
                                        pharmacy.status === "abierto"
                                            ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300"
                                            : "bg-red-100 text-red-800 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-300"
                                    }
                                >
                                    {pharmacy.status === "abierto" ? "Abierto" : "Cerrado"}
                                </Badge>
                            </div>

                            {/* Pharmacy Details */}
                            <div className="space-y-3">
                                <div className="flex items-start space-x-2">
                                    <MapPin className="w-4 h-4 text-sky-500 dark:text-sky-400 mt-0.5 shrink-0" />
                                    <div>
                                        <p className="text-sm text-sky-800 dark:text-sky-200">{pharmacy.address}</p>
                                        <p className="text-xs text-sky-600 dark:text-sky-400">{pharmacy.distance} de distancia</p>
                                    </div>
                                </div>

                                <div className="flex items-center space-x-2">
                                    <Clock className="w-4 h-4 text-sky-500 dark:text-sky-400 shrink-0" />
                                    <p className="text-sm text-sky-800 dark:text-sky-200">{pharmacy.hours}</p>
                                </div>

                                <div className="flex items-center space-x-2">
                                    <Phone className="w-4 h-4 text-sky-500 dark:text-sky-400 shrink-0" />
                                    <p className="text-sm text-sky-800 dark:text-sky-200">{pharmacy.phone}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
  );
}
