import { useEffect, useState } from 'react';

const UserAvatar = ({ src, name, className = '', fallbackClassName = '' }) => {
  const [failedSrc, setFailedSrc] = useState('');

  useEffect(() => setFailedSrc(''), [src]);

  if (src && failedSrc !== src) {
    return (
      <img
        src={src}
        alt={name || 'Account avatar'}
        referrerPolicy="no-referrer"
        onError={() => setFailedSrc(src)}
        className={className}
      />
    );
  }

  return (
    <div aria-label={name || 'Account avatar'} className={`${className} ${fallbackClassName} flex items-center justify-center font-bold`}>
      {name?.trim()?.charAt(0)?.toUpperCase() || 'H'}
    </div>
  );
};

export default UserAvatar;
