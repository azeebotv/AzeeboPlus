'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ScrollReveal } from '@/components/motion/ScrollReveal';
import { DeviceFlatIcon } from './DeviceFlatIcon';

export type DeviceIconType = 'tv' | 'tablet' | 'phone' | 'laptop' | 'gamepad' | 'vr';

export interface DeviceFeatureItem {
  iconType: DeviceIconType;
  title: string;
  desc: string;
}

export interface DeviceFeaturesSectionProps {
  config?: {
    title: string;
    subtitle: string;
    features: DeviceFeatureItem[];
  };
}

export function DeviceFeaturesSection({ config }: DeviceFeaturesSectionProps): React.ReactElement {
  const { title, subtitle, features } = config ?? {
    title: 'WE PROVIDE YOU STREAMING EXPERIENCE ACROSS VARIOUS DEVICES.',
    subtitle:
      'With Azeebo+, you can enjoy your favorite movies and TV shows anytime, anywhere. Our platform is designed to be compatible with a wide range of devices, ensuring that you never miss a moment of entertainment.',
    features: [
      {
        iconType: 'tv',
        title: 'Smart TV',
        desc: 'Enjoy high-definition viewing on your big screen with full 4K UHD support.',
      },
      {
        iconType: 'tablet',
        title: 'Tablet',
        desc: 'Stream on the go with responsive touch controls and offline downloads.',
      },
      {
        iconType: 'phone',
        title: 'Smartphone',
        desc: 'Carry your universe everywhere. Optimized for portrait and landscape.',
      },
      {
        iconType: 'laptop',
        title: 'Laptops',
        desc: 'Full desktop streaming experience with theater mode and keyboard shortcuts.',
      },
      {
        iconType: 'gamepad',
        title: 'Gaming Consoles',
        desc: 'Stream right from your PlayStation, Xbox, or compatible console.',
      },
      {
        iconType: 'vr',
        title: 'VR Headsets',
        desc: 'Immersive 360° entertainment and virtual cinema experience.',
      },
    ],
  };

  return (
    <section
      className="relative py-16 sm:py-24 px-4 sm:px-8 max-w-7xl mx-auto"
      aria-label="Device streaming compatibility"
    >
      <ScrollReveal direction="up">
        {/* Top 2-column header */}
        <div className="flex flex-col lg:flex-row items-start justify-between gap-6 lg:gap-16 mb-12">
          <div className="lg:w-7/12">
            <span className="az-overline mb-3 block text-az-flame">{title}</span>
            <h2 className="az-headline uppercase text-az-ink text-3xl sm:text-4xl lg:az-display">
              {subtitle}
            </h2>
          </div>
          <div className="lg:w-5/12 pt-2">
            <p className="az-body sm:az-lead text-az-ink-muted">
              With Azeebo+, you can enjoy your favorite movies and TV shows anytime, anywhere. Our
              platform is designed to be compatible with a wide range of devices, ensuring that you
              never miss a moment of entertainment.
            </p>
          </div>
        </div>

        {/* 3x2 Grid of 6 Device Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {features.map((feat, i) => (
            <motion.div
              key={feat.title}
              className="az-glass flex flex-col justify-between p-6"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.4 }}
              whileHover={{ translateY: -3 }}
            >
              <div>
                <div
                  className="mb-4 flex h-12 w-12 items-center justify-center rounded-az-control border border-az-scarlet/25 bg-az-scarlet/15 text-az-flame"
                  aria-hidden="true"
                >
                  <DeviceFlatIcon type={feat.iconType} className="w-6 h-6" />
                </div>
                <h3 className="az-title mb-2 text-az-ink">{feat.title}</h3>
                <p className="az-body text-az-ink-muted">{feat.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </ScrollReveal>
    </section>
  );
}
