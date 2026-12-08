import { useEffect, useState } from 'react'
import { Spinner } from './components/atoms/Spinner'
import { Pagination } from './components/molecules/Pagination'
import { Carousel } from './components/organisms/Carousel'
import { Footer } from './components/organisms/Footer'
import { Header } from './components/organisms/Header'
import { ProductContainer } from './features/products/components/ProductContainer'
import { getProducts } from './features/products/services/products.service'
import { getOffers } from './features/offers/services/offers.service'
import type { ProductsResponse } from './features/products/types'

const pageSize = 10

function App() {
  const [page, setPage] = useState(1)
  const [response, setResponse] = useState<ProductsResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    let ignoreResult = false

    async function loadProducts() {
      try {
        const data = await getProducts(page, pageSize)

        if (!ignoreResult) {
          setResponse(data)
        }
      } catch {
        if (!ignoreResult) {
          setHasError(true)
        }
      } finally {
        if (!ignoreResult) {
          setIsLoading(false)
        }
      }
    }

    void loadProducts()
    return () => {
      ignoreResult = true
    }
  }, [page])

  const [offers, setOffers] = useState<any[]>([])

useEffect(() => {
  async function loadOffers() {
    try {
      const data = await getOffers()
      setOffers(data)
    } catch (error) {
      console.log(error)
    }
  }
  loadOffers()
}, [])

  function changePage(nextPage: number) {
    setIsLoading(true)
    setHasError(false)
    setPage(nextPage)
  }

  const totalPages = response ? Math.ceil(response.count / response.limit) : 0
  const slides = response?.data.flatMap(({ id, name, imageUrl }) => (
    imageUrl?.trim() ? [{ id, title: name, imageUrl }] : []
  )) ?? []

  return (
    <div className="flex min-h-screen flex-col bg-stone-50 text-slate-900">
      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 sm:px-8">
        <h1 className="mb-6 text-3xl font-bold tracking-tight sm:text-4xl">Productos</h1>

        {isLoading && <Spinner label="Cargando productos…" />}
        {!isLoading && hasError && (
          <p role="alert" className="text-red-700">No se pudieron cargar los productos.</p>
        )}
        {!isLoading && !hasError && response && (
          response.data.length > 0
            ? (
              <>
                <Carousel slides={slides} onSelect={(id) => document.getElementById(`product-${id}`)?.focus()} />
                <ProductContainer products={response.data} />
              </>
            )
            : <p role="status">No hay productos para mostrar.</p>
        )}

        <Pagination
          page={page}
          totalPages={totalPages}
          isLoading={isLoading}
          onPageChange={changePage}
        />
        <section className="mt-10">
  <h2 className="mb-4 text-2xl font-bold">Cupones disponibles</h2>

  {offers.length === 0 ? (
    <p>No hay cupones disponibles</p>
  ) : (
    <ul className="list-disc pl-5 space-y-2">
      {offers.map((offer) => (
        <li key={offer.id}>
          <strong>{offer.name}</strong> - Código: {offer.code} ({offer.discountPercentage}% de descuento)
        </li>
      ))}
    </ul>
  )}
</section>
      </main>
      <Footer />
    </div>
  )
}

export default App
