import { useEffect, useState } from 'react';
import { BagItem, PageRoute } from './data/products';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { BagDrawer } from './components/BagDrawer';
import { StorePage } from './pages/StorePage';
import { ProductPage } from './pages/ProductPage';

const VALID_ROUTES: PageRoute[] = ['store', 'mac', 'iphone', 'watch', 'vision'];

function readRouteFromHash(): PageRoute {
  if (typeof window === 'undefined') return 'store';
  const raw = window.location.hash.replace(/^#\/?/, '') as PageRoute;
  return VALID_ROUTES.includes(raw) ? raw : 'store';
}

export default function App() {
  const [route, setRoute] = useState<PageRoute>(readRouteFromHash);
  const [bagOpen, setBagOpen] = useState(false);
  const [bagItems, setBagItems] = useState<BagItem[]>([]);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(readRouteFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (nextRoute: PageRoute) => {
    setRoute(nextRoute);
    const targetHash = `#${nextRoute}`;
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [route]);

  const handleAddToBag = (newItem: BagItem) => {
    setBagItems((prev) => {
      const existing = prev.find((item) => item.uid === newItem.uid);
      if (existing) {
        return prev.map((item) =>
          item.uid === newItem.uid ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [...prev, newItem];
    });
    setBagOpen(true);
  };

  const handleUpdateQty = (uid: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((item) => (item.uid === uid ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveItem = (uid: string) => {
    setBagItems((prev) => prev.filter((item) => item.uid !== uid));
  };

  const handleClearBag = () => {
    setBagItems([]);
  };

  const bagCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F7] text-[#1D1D1F]">
      <Header
        activeRoute={route}
        onNavigate={navigate}
        bagCount={bagCount}
        onOpenBag={() => setBagOpen(true)}
      />

      <main className="flex-1">
        {route === 'store' ? (
          <StorePage onNavigate={navigate} onAddToBag={handleAddToBag} />
        ) : (
          <ProductPage productId={route} onNavigate={navigate} onAddToBag={handleAddToBag} />
        )}
      </main>

      <Footer onNavigate={navigate} />

      <BagDrawer
        open={bagOpen}
        onClose={() => setBagOpen(false)}
        items={bagItems}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearBag={handleClearBag}
      />
    </div>
  );
}
