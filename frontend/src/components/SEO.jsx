import React from 'react';
import { Helmet } from 'react-helmet-async';

const SEO = ({ title, description, type = 'website', image, url }) => {
  const siteTitle = 'STORECar - Định Giá & Mua Bán Xe Ô Tô Cũ';
  const fullTitle = title ? `${title} | STORECar` : siteTitle;
  const defaultDescription = 'Hệ thống định giá ô tô cũ chính xác bằng AI. Đăng bán xe nhanh chóng, kiểm định 223 điểm, an toàn, minh bạch.';

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description || defaultDescription} />
      
      {/* Open Graph / Facebook / Zalo */}
      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description || defaultDescription} />
      {image && <meta property="og:image" content={image} />}
      {url && <meta property="og:url" content={url} />}
      
      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description || defaultDescription} />
    </Helmet>
  );
};

export default SEO;
