import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, ArrowRight, X, Calendar, User, Share2, Sparkles } from 'lucide-react';
import { db, collection, getDocs, limit, query } from '../services/firebase';

const formatCategoryLabel = (categories, fallback = 'Poradnik') => {
  if (Array.isArray(categories) && categories.length > 0) {
    return categories.join(' · ');
  }
  if (typeof categories === 'string' && categories.trim()) {
    return categories;
  }
  return fallback;
};

const hasHtmlTags = (value) => typeof value === 'string' && /<[a-z][\s\S]*>/i.test(value);

const FALLBACK_POSTS = [
  {
    id: 'f1',
    title: 'Przegląd 5-letni domu: na co zwraca uwagę inspektor i co grozi za jego brak?',
    src: 'https://images.unsplash.com/photo-1541888946425-d81bb19480c5?auto=format&fit=crop&q=80&w=800',
    categories: 'Prawo Budowlane',
    createdAtFormatted: 'Wrzesień 2026',
    content: 'Wielki przegląd 5-letni to fundamentalny obowiązek każdego właściciela nieruchomości w Polsce. Zgodnie z art. 62 ust. 1 pkt 2 Prawa budowlanego, badaniu podlega stan techniczny i przydatność do użytkowania całego obiektu budowlanego, estetyka obiektu oraz jego otoczenia. Ponadto kontrolą objęta jest instalacja elektryczna i piorunochronna w zakresie stanu sprawności połączeń, osprzętu, zabezpieczeń i środków ochrony od porażeń, oporności izolacji przewodów oraz uziemień instalacji i aparatów.\n\nBrak tego przeglądu to nie tylko ryzyko mandatu od PINB do 5 000 zł, ale przede wszystkim brak ochrony ubezpieczeniowej w przypadku pożaru lub uszkodzenia poszycia dachowego przez wichurę.'
  },
  {
    id: 'f2',
    title: 'Dlaczego nieszczelność gazu to nie tylko ryzyko wybuchu, ale i utraty polisy?',
    src: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&q=80&w=800',
    categories: 'Instalacja Gazowa',
    createdAtFormatted: 'Sierpień 2026',
    content: 'Coroczna kontrola instalacji gazowej polega na próbie ciśnieniowej za pomocą certyfikowanego manometru oraz sprawdzeniu wszystkich połączeń gwintowanych, zaworów i urządzeń gazowych (kocioł, piecyk, płyta gazowa) detektorem mikro-wycieków. Gaz ziemny oraz propan-butan w stężeniu wybuchowym stwarzają bezpośrednie zagrożenie życia. Ponadto, protokół z próby szczelności jest pierwszym dokumentem, o który prosi likwidator szkód po jakimkolwiek zdarzeniu ubezpieczeniowym.'
  },
  {
    id: 'f3',
    title: 'Wentylacja grawitacyjna w domach jednorodzinnych: jak uniknąć czadu?',
    src: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&q=80&w=800',
    categories: 'Wentylacja i Kominy',
    createdAtFormatted: 'Lipiec 2026',
    content: 'W okresie jesienno-zimowym sprawna wentylacja grawitacyjna to kwestia życia i śmierci. Tlenek węgla (czad) jest gazem bezwonnym, bezbarwnym i lżejszym od powietrza. Nasz pomiar anemometrem weryfikuje faktyczny przepływ powietrza w kratkach wentylacyjnych. Brak odpowiedniego nawiewu przez nawiewniki okienne powoduje cofanie się spalin z komina (tzw. ciąg wsteczny).'
  }
];

export default function BlogFeedMobile({ onOpenOrder }) {
  const navigate = useNavigate();
  const [posts, setPosts] = useState(FALLBACK_POSTS);
  const [selectedPost, setSelectedPost] = useState(null);

  const handleGoToOrderForm = () => {
    setSelectedPost(null);
    if (typeof onOpenOrder === 'function') {
      onOpenOrder();
    } else {
      navigate('/zamow');
    }
  };

  const handleArticleLinkClick = (e) => {
    const anchor = e.target.closest && e.target.closest('a');
    if (!anchor) return;
    const href = anchor.getAttribute('href') || '';
    if (href === '/form' || href.startsWith('/form?') || href === '/#inspection-form') {
      e.preventDefault();
      handleGoToOrderForm();
    }
  };

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const q = query(collection(db, "posts"), limit(30));
        const snapshot = await getDocs(q);
        if (!snapshot.empty) {
          const fetched = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
          fetched.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
          setPosts(fetched);
        }
      } catch (err) {
        console.log("Użyto lokalnych artykułów poradnikowych:", err);
      }
    };

    fetchPosts();
  }, []);

  return (
    <section className="section-mobile" id="poradnik-blog">
      <div className="section-tag">
        <BookOpen size={13} />
        <span>Baza Wiedzy Inżynierskiej</span>
      </div>
      <h3 className="section-title">Poradnik Właściciela Domu</h3>
      <p className="section-subtitle">
        Praktyczne wskazówki prawne i techniczne przygotowane przez uprawnionych inżynierów.
      </p>

      {/* Horizontal scrolling mini cards */}
      <div className="blog-cards-slider">
        {posts.map(post => (
          <div 
            key={post.id} 
            className="blog-mini-card"
            onClick={() => setSelectedPost(post)}
          >
            <img 
              src={post.src || 'https://images.unsplash.com/photo-1541888946425-d81bb19480c5?auto=format&fit=crop&q=80&w=600'} 
              alt={post.title} 
              className="blog-img-cover"
              loading="lazy"
            />
            <div className="blog-card-body">
              <span className="blog-card-tag">{formatCategoryLabel(post.categories, 'Poradnik')}</span>
              <h4 className="blog-card-title">{post.title}</h4>
              <span className="blog-card-readmore">
                Czytaj artykuł <ArrowRight size={13} />
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Full Article Reader Modal */}
      {selectedPost && (
        <div className="blog-modal-backdrop" onClick={() => setSelectedPost(null)}>
          <div className="blog-modal-content" onClick={(e) => e.stopPropagation()}>
            <button 
              type="button" 
              className="blog-modal-close-btn"
              onClick={() => setSelectedPost(null)}
            >
              <X size={16} />
              <span>Wróć do strony</span>
            </button>

            <img 
              src={selectedPost.src || 'https://images.unsplash.com/photo-1541888946425-d81bb19480c5?auto=format&fit=crop&q=80&w=800'} 
              alt={selectedPost.title}
              style={{ width: '100%', maxHeight: '220px', objectFit: 'cover', borderRadius: '12px', marginBottom: '16px' }}
            />

            <span style={{ fontSize: '11px', color: '#ea580c', fontWeight: 700, textTransform: 'uppercase' }}>
              {formatCategoryLabel(selectedPost.categories, 'Poradnik techniczny')}
            </span>
            <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', lineHeight: '1.3', margin: '8px 0 16px' }}>
              {selectedPost.title}
            </h2>

            <div
              onClick={handleArticleLinkClick}
              style={{ fontSize: '14.5px', lineHeight: '1.65', color: '#334155', whiteSpace: hasHtmlTags(selectedPost.content) ? 'normal' : 'pre-line', marginBottom: '24px' }}
            >
              {hasHtmlTags(selectedPost.content) ? (
                <div dangerouslySetInnerHTML={{ __html: selectedPost.content }} />
              ) : (
                selectedPost.content
              )}
              {selectedPost.content2 && (
                hasHtmlTags(selectedPost.content2) ? (
                  <div style={{ marginTop: '16px' }} dangerouslySetInnerHTML={{ __html: selectedPost.content2 }} />
                ) : (
                  <div style={{ marginTop: '16px' }}>
                    {selectedPost.content2}
                  </div>
                )
              )}
            </div>

            <div className="summary-estimate-card" style={{ marginTop: '20px', textAlign: 'center', padding: '20px 16px' }}>
              <h4 style={{ color: '#0f172a', fontSize: '16px', fontWeight: 800, marginBottom: '6px' }}>
                Potrzebujesz przeglądu technicznego nieruchomości?
              </h4>
              <p style={{ fontSize: '13px', color: '#475569', marginBottom: '14px', lineHeight: '1.45' }}>
                Wypełnij krótki formularz — uprawniony inżynier PIIB przyjedzie na Twój obiekt w ciągu 48h.
              </p>
              <button 
                type="button" 
                className="hero-btn-primary"
                onClick={handleGoToOrderForm}
              >
                Zamów przegląd
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
