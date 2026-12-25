import React, { useState, useEffect } from 'react';
import { BookOpen, ArrowRight, X, Calendar, User, Share2, Sparkles } from 'lucide-react';
import { db, collection, getDocs, limit, query } from '../services/firebase';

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
  const [posts, setPosts] = useState(FALLBACK_POSTS);
  const [selectedPost, setSelectedPost] = useState(null);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const q = query(collection(db, "posts"), limit(6));
        const snapshot = await getDocs(q);
        if (!snapshot.empty) {
          const fetched = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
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
              <span className="blog-card-tag">{post.categories || 'Poradnik'}</span>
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

            <span style={{ fontSize: '11px', color: '#38bdf8', fontWeight: 700, textTransform: 'uppercase' }}>
              {selectedPost.categories || 'Poradnik techniczny'}
            </span>
            <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#ffffff', lineHeight: '1.3', margin: '8px 0 16px' }}>
              {selectedPost.title}
            </h2>

            <div style={{ fontSize: '14px', lineHeight: '1.65', color: '#cbd5e1', whiteSpace: 'pre-line', marginBottom: '24px' }}>
              {selectedPost.content}
              {selectedPost.content2 && (
                <div style={{ marginTop: '16px' }}>
                  {selectedPost.content2}
                </div>
              )}
            </div>

            <div className="summary-estimate-card" style={{ marginTop: '20px', textAlign: 'center' }}>
              <h4 style={{ color: '#fff', fontSize: '15px', marginBottom: '6px' }}>
                Potrzebujesz takiego badania w swoim domu?
              </h4>
              <p style={{ fontSize: '12.5px', color: '#94a3b8', marginBottom: '12px' }}>
                Nasi inżynierowie z uprawnieniami PIIB przyjadą na Twój obiekt w ciągu 48h.
              </p>
              <button 
                type="button" 
                className="hero-btn-primary"
                onClick={() => {
                  setSelectedPost(null);
                  onOpenOrder();
                }}
              >
                Zamów badanie techniczne
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
