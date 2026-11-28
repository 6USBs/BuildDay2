const products = [
  { id: 'mug', image: new URL('./images/mug.svg?no-inline', import.meta.url).href, name: 'Ceramic mug', price: 500 },
  { id: 'plant', image: new URL('./images/plant.svg?no-inline', import.meta.url).href, name: 'House plant', price: 800 },
  { id: 'bag', image: new URL('./images/bag.svg?no-inline', import.meta.url).href, name: 'Shopping bag', price: 400 },
];

type BasketProps = {
  basket: string[];
  add: (id: string) => void;
};

const pounds = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });

function formatPrice(pence: number) {
  return pounds.format(pence / 100);
}

function basketLines(basket: string[]) {
  return products
    .map((product) => ({ ...product, quantity: basket.filter((id) => id === product.id).length }))
    .filter((product) => product.quantity > 0);
}

export function basketTotal(basket: string[]) {
  return formatPrice(basketLines(basket).reduce((sum, product) => sum + product.price * product.quantity, 0));
}

export function ProductList({ basket, add }: BasketProps) {
  return (
    <ul className="shop-products">
      {products.map((product) => {
        const added = basket.includes(product.id);
        return (
          <li className="card" key={product.id}>
            <img src={product.image} alt="" loading="lazy" />
            <h3>{product.name}</h3>
            <p><strong>{formatPrice(product.price)}</strong></p>
            <button type="button" className="secondary"
              aria-label={added ? `Add another ${product.name} to basket` : `Add ${product.name} to basket`}
              onClick={() => add(product.id)}>
              {added ? 'Add another' : 'Add to basket'}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function BasketSummary({ basket, remove }: { basket: string[]; remove?: (id: string) => void }) {
  const lines = basketLines(basket);

  return (
    <>
      <ul className="shop-basket">
        {lines.map((product) => (
          <li key={product.id}>
            <span>{product.name} × {product.quantity}</span>
            <strong>{formatPrice(product.price * product.quantity)}</strong>
            {remove && <button type="button" className="secondary"
              aria-label={`Remove one ${product.name}`}
              onClick={() => remove(product.id)}>Remove</button>}
          </li>
        ))}
      </ul>
      <p><strong>Total · {basketTotal(basket)}</strong></p>
    </>
  );
}
