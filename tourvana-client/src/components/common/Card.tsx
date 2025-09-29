import React from 'react';

type Props = {
  children: React.ReactNode;
  className?: string;
};

export default function Card({ children, className }: Props) {
  return (
    <div className={`bg-white rounded-lg shadow border border-gray-100 ${className ?? ''}`}>
      {children}
    </div>
  );
}

