import { useState, useEffect } from 'react';
import { getPostsRequest } from '../services/api';

function Posts() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadPosts = async () => {
      try {
        const data = await getPostsRequest();
        setPosts(data.slice(0, 8));
      } catch {
        setError('No fue posible cargar los posts.');
      } finally {
        setLoading(false);
      }
    };

    loadPosts();
  }, []);

  if (loading) return <p className="muted-text">Cargando posts...</p>;
  if (error) return <p className="error-text">{error}</p>;

  return (
    <div className="card">
      <h2>Posts</h2>
      <p className="muted-text">Contenido dinamico cargado desde la API del servidor.</p>
      {posts.map((post) => (
        <div key={post.id} className="post-card">
          <h3>{post.title}</h3>
          <p>{post.body}</p>
        </div>
      ))}
    </div>
  );
}

export default Posts;