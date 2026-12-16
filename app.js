const cards = [...document.querySelectorAll('.card')];
const search = document.querySelector('#search');
const category = document.querySelector('#category');
function filterProducts() {
  const q = search.value.trim().toLowerCase();
  let count = 0;
  cards.forEach(card => {
    const name = card.querySelector('h3').textContent.toLowerCase();
    const match = name.includes(q) &&
      (category.value === 'all' || card.dataset.category === category.value);
    card.hidden = !match;
    if (match) count++;
  });
  document.querySelector('#result').textContent = `${count} produk ditemukan`;
}
search.addEventListener('input', filterProducts);
category.addEventListener('change', filterProducts);
filterProducts();
// M06: state keranjang dan simulasi pesanan
const cart = new Map();
const list = document.querySelector('#cart');
const order = document.querySelector('#order');
const message = document.querySelector('#message');
const rupiah = n => new Intl.NumberFormat('id-ID', {
  style: 'currency', currency: 'IDR', maximumFractionDigits: 0
}).format(n);
function action(label, handler) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
   button.addEventListener('click', handler);
  return button;
}
function changeQty(id, delta) {
  const item = cart.get(id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart.delete(id);
  message.textContent = '';
  renderCart();
}
function renderCart() {
  list.replaceChildren();
  let total = 0;
  let units = 0;
  cart.forEach((item, id) => {
    const li = document.createElement('li');
    const subtotal = item.price * item.qty;
    li.textContent = `${item.name} × ${item.qty} = ${rupiah(subtotal)}`;
    total += subtotal;
    units += item.qty;
    const actions = document.createElement('div');
    actions.className = 'cart-actions';
    actions.append(
      action('Kurangi ' + item.name, () => changeQty(id, -1)),
      action('Tambah ' + item.name, () => changeQty(id, 1)),
      action('Hapus ' + item.name, () => {
        cart.delete(id);
        message.textContent = '';
        renderCart();
      })
    );
    li.append(actions);
    list.append(li);
  });
  document.querySelector('#empty').hidden = cart.size > 0;
  document.querySelector('#units').textContent = units;
  document.querySelector('#total').textContent = rupiah(total);
  order.disabled = cart.size === 0;
}
document.querySelectorAll('.add').forEach(button => {
  button.addEventListener('click', () => {
     const card = button.closest('.card');
    const id = card.dataset.id;
    const item = cart.get(id) || {
      name: card.querySelector('h3').textContent,
      price: Number(card.dataset.price), qty: 0
    };
    item.qty++;
    cart.set(id, item);
    message.textContent = item.name + ' ditambahkan.';
    renderCart();
  });
});
document.querySelector('#checkout').addEventListener('submit', event => {
  event.preventDefault();
  if (!cart.size) return;
  cart.clear();
  renderCart();
  event.target.reset();
  message.textContent = 'Simulasi berhasil. Tidak ada data yang dikirim.';
});
renderCart();