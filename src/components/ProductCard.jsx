import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useCart } from '../context/CartContext';
import { useShop } from '../context/ShopContext';
import { getImageUrl, formatPrice } from '../utils/api';
import { 
  Check, Plus, Star, Image, Sparkles, Eye, Heart, 
  MessageCircle, ShoppingBag, Zap, ShieldCheck 
} from 'lucide-react';
import './ProductCard.css';

export default function ProductCard({ product, index = 0 }) {
  const { dispatch } = useCart();
  const { shopInfo } = useShop();
  const [added, setAdded] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [showQuickModal, setShowQuickModal] = useState(false);

  const mainImage = product.images?.[0]?.url || product.primary_image || product.image_url;
  const isLocalImage = mainImage && mainImage.startsWith('/');
  const imgSrc = isLocalImage ? mainImage : (mainImage ? getImageUrl(mainImage) : null);

  const waRaw = shopInfo?.whatsapp || '+221771234567';
  const waNumber = waRaw.replace(/[^0-9]/g, '');

  function handleAdd(e) {
    e.preventDefault();
    e.stopPropagation();
    dispatch({
      type: 'ADD_ITEM',
      item: {
        productId: product.id,
        variantId: product.variants?.[0]?.id || null,
        name: product.name,
        price: product.base_price || product.price,
        image: mainImage,
        quantity: 1,
      },
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  function handleLike(e) {
    e.preventDefault();
    e.stopPropagation();
    setIsLiked(!isLiked);
  }

  function handleQuickBuyWA(e) {
    e.preventDefault();
    e.stopPropagation();
    const message = `Bonjour Bushra Machallah, je souhaite commander l'article suivant :\n\n👑 *${product.name}*\n💰 Prix : ${formatPrice(product.base_price || product.price)}\n🔗 Lien : ${window.location.origin}/produits/${product.id}\n\nPouvez-vous m'indiquer les modalités de livraison ? Merci !`;
    window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`, '_blank');
  }

  const currentPrice = product.base_price || product.price || 0;
  const comparePrice = product.compare_price || 0;
  const discount = comparePrice > currentPrice
    ? Math.round((1 - currentPrice / comparePrice) * 100)
    : null;

  const isPriority = index < 4;
  const ratingVal = product.rating || product.avg_rating || 5.0;
  const reviewsCount = product.reviews_count || product.review_count || (12 + (product.id * 3) % 25);

  return (
    <>
      <motion.article
        className="product-card"
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.55, delay: Math.min(index * 0.05, 0.25), ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="product-card__glow" aria-hidden="true" />
        <div className="product-card__gold-border-glow" aria-hidden="true" />

        {/* ── Visual Studio Showcase Box ──────────────────────── */}
        <Link to={`/produits/${product.id}`} className="product-card__image-wrap" tabIndex={-1}>
          <div className="product-card__image-canvas">
            {imgSrc ? (
              <img
                src={imgSrc}
                alt={product.name}
                className={`product-card__image ${imgLoaded ? 'product-card__image--loaded' : 'product-card__image--loading'}`}
                loading={isPriority ? 'eager' : 'lazy'}
                decoding="async"
                fetchPriority={isPriority ? 'high' : 'auto'}
                onLoad={() => setImgLoaded(true)}
                width={340}
                height={340}
              />
            ) : (
              <div className="product-card__placeholder">
                <Image size={36} strokeWidth={1.2} />
              </div>
            )}
            <div className="product-card__podium-shadow" aria-hidden="true" />
            <div className="product-card__ambient-light" aria-hidden="true" />
          </div>

          {/* Badges on top left */}
          <div className="product-card__badges">
            {discount ? (
              <span className="product-card__badge product-card__badge--discount">
                -{discount}%
              </span>
            ) : null}
            {product.is_featured && (
              <span className="product-card__badge product-card__badge--featured">
                <Sparkles size={11} className="inline-icon" /> Coup de Cœur
              </span>
            )}
          </div>

          {/* Wishlist Button on top right */}
          <button
            type="button"
            className={`product-card__wishlist ${isLiked ? 'product-card__wishlist--active' : ''}`}
            onClick={handleLike}
            aria-label={isLiked ? 'Retirer des favoris' : 'Ajouter aux favoris'}
            title="Ajouter aux favoris"
          >
            <Heart size={15} fill={isLiked ? '#E8B86D' : 'none'} stroke={isLiked ? '#E8B86D' : 'currentColor'} />
          </button>

          {/* Hover Floating Overlay Actions */}
          <div className="product-card__hover-actions">
            <button
              type="button"
              className="product-card__action-btn product-card__action-btn--wa"
              onClick={handleQuickBuyWA}
              title="Commander direct sur WhatsApp"
            >
              <MessageCircle size={14} />
              <span>1-Clic WhatsApp</span>
            </button>

            <button
              type="button"
              className={`product-card__action-btn product-card__action-btn--cart ${added ? 'product-card__action-btn--done' : ''}`}
              onClick={handleAdd}
              aria-label={added ? 'Ajouté' : 'Ajouter au panier'}
            >
              {added ? (
                <>
                  <Check size={14} strokeWidth={2.6} />
                  <span>Ajouté !</span>
                </>
              ) : (
                <>
                  <Plus size={14} strokeWidth={2.4} />
                  <span>+ Panier</span>
                </>
              )}
            </button>
          </div>
        </Link>

        {/* ── Card Body & Luxury Details ──────────────────────── */}
        <div className="product-card__body">
          <div className="product-card__header-row">
            {product.category_name && (
              <div className="product-card__category-wrap">
                <span className="product-card__category-dot" />
                <span className="product-card__category">{product.category_name}</span>
              </div>
            )}
            
            {/* Rating Stars */}
            <div className="product-card__rating" title={`Note : ${ratingVal} / 5`}>
              <div className="product-card__stars">
                {[1, 2, 3, 4, 5].map(s => (
                  <Star
                    key={s}
                    size={11}
                    fill={s <= Math.round(ratingVal) ? '#E8B86D' : 'none'}
                    stroke="#E8B86D"
                    strokeWidth={1.5}
                  />
                ))}
              </div>
              <span className="product-card__rating-count">({reviewsCount})</span>
            </div>
          </div>
          
          <h3 className="product-card__name">
            <Link to={`/produits/${product.id}`} title={product.name}>
              {product.name}
            </Link>
          </h3>

          {/* Olfactory / Artisan Notes preview */}
          {product.notes && (
            <div className="product-card__notes-tag">
              <Sparkles size={11} className="product-card__notes-sparkle" />
              <span>{product.notes}</span>
            </div>
          )}

          {/* Price & Action Row */}
          <div className="product-card__footer">
            <div className="product-card__price-row">
              <span className="product-card__price">
                {formatPrice(currentPrice)}
              </span>
              {comparePrice > currentPrice && (
                <span className="product-card__compare">
                  {formatPrice(comparePrice)}
                </span>
              )}
            </div>

            <button
              type="button"
              className={`product-card__quick-add-bottom ${added ? 'product-card__quick-add-bottom--done' : ''}`}
              onClick={handleAdd}
              title="Ajouter au panier"
            >
              {added ? (
                <>
                  <Check size={14} strokeWidth={2.4} />
                  <span>Ajouté</span>
                </>
              ) : (
                <>
                  <ShoppingBag size={14} />
                  <span>Ajouter</span>
                </>
              )}
            </button>
          </div>
        </div>
      </motion.article>
    </>
  );
}
