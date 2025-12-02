import React, { useState, useEffect } from 'react';
import { User, LogOut, File, Folder, Calendar, HardDrive, Shield, CheckCircle, Cloud } from 'lucide-react';

const GoogleOAuthApp = () => {
  const [user, setUser] = useState(null);
  const [driveFiles, setDriveFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const CLIENT_ID = '1057352055512-usf018ahcokqd1drjfanbqiu9ldrr668.apps.googleusercontent.com';
  
  const SCOPES = [
    'https://www.googleapis.com/auth/userinfo.profile',
    'https://www.googleapis.com/auth/userinfo.email',
    'https://www.googleapis.com/auth/drive.readonly'
  ].join(' ');

  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    document.body.appendChild(script);

    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  const handleGoogleLogin = () => {
    if (typeof google === 'undefined') {
      setError('Google Identity Services no está cargado');
      return;
    }

    const client = google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID,
      scope: SCOPES,
      callback: async (response) => {
        if (response.error) {
          setError('Error en la autenticación: ' + response.error);
          return;
        }
        
        const accessToken = response.access_token;
        await fetchUserInfo(accessToken);
        await fetchDriveFiles(accessToken);
      },
    });

    client.requestAccessToken();
  };

  const fetchUserInfo = async (accessToken) => {
    try {
      setLoading(true);
      const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      });

      if (!response.ok) throw new Error('Error al obtener información del usuario');

      const userData = await response.json();
      setUser({
        name: userData.name,
        email: userData.email,
        picture: userData.picture,
        accessToken: accessToken
      });
      setError(null);
    } catch (err) {
      setError('Error al obtener información del usuario: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchDriveFiles = async (accessToken) => {
    try {
      setLoading(true);
      const response = await fetch(
        'https://www.googleapis.com/drive/v3/files?pageSize=10&fields=files(id,name,mimeType,createdTime,modifiedTime)',
        {
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        }
      );

      if (!response.ok) throw new Error('Error al obtener archivos de Drive');

      const data = await response.json();
      setDriveFiles(data.files || []);
      setError(null);
    } catch (err) {
      setError('Error al obtener archivos de Drive: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setDriveFiles([]);
    setError(null);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getFileIcon = (mimeType) => {
    if (mimeType.includes('folder')) return <Folder className="icon-folder" />;
    if (mimeType.includes('document')) return <File className="icon-doc" />;
    if (mimeType.includes('spreadsheet')) return <File className="icon-sheet" />;
    if (mimeType.includes('presentation')) return <File className="icon-slide" />;
    if (mimeType.includes('image')) return <File className="icon-image" />;
    return <File className="icon-file-default" />;
  };

  return (
    <div className="app-container">
      <div className="max-w-container mx-auto">
        {/* Header principal con animación */}
        <div className="header-main-section">
          <div className="header-icon-wrapper">
            <Shield className="header-icon" />
          </div>
          <h1 className="header-title">
            OAuth 2.0
          </h1>
          <p className="header-subtitle">
            Autenticación segura con Google Drive
          </p>
        </div>

        {/* Mensajes de error mejorados */}
        {error && (
          <div className="error-message-box">
            <div className="error-message-content">
              <div className="error-message-icon-wrapper">
                <svg className="error-message-icon" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"/>
                </svg>
              </div>
              <p className="error-message-text">{error}</p>
            </div>
          </div>
        )}

        {/* Vista sin autenticar */}
        {!user && (
          <div className="card-unauthenticated">
            {/* Banner superior con gradiente */}
            <div className="banner-gradient">
              <Cloud className="banner-icon" />
              <h2 className="banner-title">¡Bienvenido!</h2>
              <p className="banner-subtitle">Conecta tu cuenta de Google de forma segura</p>
            </div>

            {/* Contenido principal */}
            <div className="card-content-padding">
              <div className="max-w-md mx-auto text-center mb-8">
                <h3 className="card-content-title">
                  Accede a tus archivos
                </h3>
                <p className="card-content-text">
                  Inicia sesión con tu cuenta de Google para ver y gestionar tus archivos de Drive de manera segura
                </p>

                {/* Botón de Google mejorado */}
                <button
                  onClick={handleGoogleLogin}
                  className="btn-google"
                >
                  <svg className="btn-google-icon" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  <span className="btn-google-text">Continuar con Google</span>
                </button>
              </div>

              {/* Features con iconos */}
              <div className="grid-features">
                <div className="feature-card feature-safe">
                  <div className="feature-icon-wrapper feature-safe-icon-bg">
                    <Shield className="feature-icon" />
                  </div>
                  <h4 className="feature-title">Seguro</h4>
                  <p className="feature-text">Protección OAuth 2.0</p>
                </div>
                <div className="feature-card feature-drive">
                  <div className="feature-icon-wrapper feature-drive-icon-bg">
                    <HardDrive className="feature-icon" />
                  </div>
                  <h4 className="feature-title">Drive</h4>
                  <p className="feature-text">Acceso a tus archivos</p>
                </div>
                <div className="feature-card feature-easy">
                  <div className="feature-icon-wrapper feature-easy-icon-bg">
                    <CheckCircle className="feature-icon" />
                  </div>
                  <h4 className="feature-title">Fácil</h4>
                  <p className="feature-text">Un solo clic</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Vista autenticada */}
        {user && (
          <div className="space-y-6">
            {/* Perfil del usuario mejorado */}
            <div className="card-profile">
              {/* Banner con gradiente */}
              <div className="banner-gradient-profile"></div>
              
              <div className="profile-content-padding">
                <div className="profile-header-flex">
                  <div className="profile-user-info-flex">
                    <img
                      src={user.picture}
                      alt={user.name}
                      className="profile-picture"
                    />
                    <div className="profile-details-wrapper">
                      <h3 className="profile-name">
                        {user.name}
                      </h3>
                      <p className="profile-email">
                        <CheckCircle className="profile-email-icon" />
                        {user.email}
                      </p>
                    </div>
                  </div>
                  
                  <button
                    onClick={handleLogout}
                    className="btn-logout"
                  >
                    <LogOut className="btn-logout-icon" />
                    Cerrar sesión
                  </button>
                </div>

                {/* Stats */}
                <div className="grid-stats">
                  <div className="stat-item">
                    <p className="stat-number stat-files">
                      {driveFiles.length}
                    </p>
                    <p className="stat-label">Archivos</p>
                  </div>
                  <div className="stat-item">
                    <p className="stat-number stat-connected">
                      <CheckCircle className="stat-icon" />
                    </p>
                    <p className="stat-label">Conectado</p>
                  </div>
                  <div className="stat-item">
                    <p className="stat-number stat-secure">
                      <Shield className="stat-icon" />
                    </p>
                    <p className="stat-label">Seguro</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Lista de archivos de Drive mejorada */}
            <div className="card-drive-files">
              <div className="drive-header-flex">
                <div className="drive-header-details">
                  <div className="drive-header-icon-bg">
                    <HardDrive className="drive-header-icon" />
                  </div>
                  <div>
                    <h2 className="drive-header-title">
                      Google Drive
                    </h2>
                    <p className="drive-header-subtitle">Tus archivos recientes</p>
                  </div>
                </div>
              </div>

              {loading ? (
                <div className="drive-loading-wrapper">
                  <div className="drive-spinner-wrapper">
                    <div className="drive-spinner-base"></div>
                    <div className="drive-spinner-active"></div>
                  </div>
                  <p className="drive-loading-text">Cargando archivos...</p>
                </div>
              ) : driveFiles.length > 0 ? (
                <div className="drive-files-list">
                  {driveFiles.map((file, index) => (
                    <div
                      key={file.id}
                      className="drive-file-item"
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <div className="drive-file-icon-bg">
                        {getFileIcon(file.mimeType)}
                      </div>
                      <div className="drive-file-info">
                        <p className="drive-file-name">
                          {file.name}
                        </p>
                        <div className="drive-file-date-wrapper">
                          <Calendar className="drive-file-date-icon" />
                          <span>Modificado: {formatDate(file.modifiedTime)}</span>
                        </div>
                      </div>
                      <div className="drive-file-arrow-wrapper">
                        <svg className="drive-file-arrow" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="drive-no-files">
                  <Folder className="drive-no-files-icon" />
                  <p className="drive-no-files-text">No se encontraron archivos</p>
                  <p className="drive-no-files-subtext">Tu Drive parece estar vacío</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Footer mejorado */}
        <div className="app-footer">
          <div className="footer-title-flex">
            <Shield className="footer-shield-icon" />
            <p className="footer-title">Trabajo Práctico - OAuth 2.0 con Google</p>
          </div>
          <p className="footer-subtitle">
            Implementación con React y Google Identity Services
          </p>
          <div className="footer-checks-wrapper">
            <span className="footer-check-item">
              <CheckCircle className="footer-check-icon" />
              Seguro
            </span>
            <span className="footer-check-item">
              <CheckCircle className="footer-check-icon" />
              Encriptado
            </span>
            <span className="footer-check-item">
              <CheckCircle className="footer-check-icon" />
              OAuth 2.0
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GoogleOAuthApp;