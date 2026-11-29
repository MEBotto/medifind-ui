import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { DemoProduct } from "@/features/catalog/demoProducts";

export function ProductCard({ product, handleAddToCart }: { product: DemoProduct; handleAddToCart: () => void }) {
  return (
    <Link
                        to={`/dashboard/pharmacies/${product.pharmacy}/products/${product.id}`}
                        className="block">
                        <Card
                            className="bg-linear-to-br from-sky-50 to-sky-100 border-sky-200 hover:shadow-lg transition-all duration-200"
                        >

                            <CardHeader>
                                <div className="flex justify-center items-center">
                                    <div className="w-50 h-50 md:w-55 md:h-55 bg-sky-200 rounded-lg">
                                        <img src={product.img} className="w-full h-full" />
                                    </div>
                                </div>
                            </CardHeader>

                            <CardContent className="space-y-3">

                                <div className="flex justify-between">
                                    <div className="flex items-center justify-center space-x-3">

                                        <div className="flex flex-col justify-center space-y-1">
                                            <p className="text-2xl font-semibold text-sky-800  h-[60px] line-clamp-2">{product.name} {product.laboratory} {product.dosage}{product.magnitude} </p>
                                            <p className="text-md text-sky-600 mt-2 h-[60px] line-clamp-2">{product.description}</p>
                                            <p className="text-xl text-chart-4/80 mt-2">Farmacia {product.pharmacy}</p>
                                            <p className="font-semibold text-2xl text-green-600 mt-2">${product.price.toFixed(2)}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-auto pt-4">
                                    <Button className="bg-sky-400 hover:bg-sky-500 text-white w-full" onClick={(e) => {
                                        e.stopPropagation()
                                        e.preventDefault()
                                        handleAddToCart()
                                    }}>
                                        Agregar al carrito
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
  );
}
