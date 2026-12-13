import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocalSearchParams, type Href } from 'expo-router';
import Head from 'expo-router/head';
import { Platform, Pressable, Text, View } from 'react-native';

import { PortraitImage } from '@/components/portrait-image';
import { SiteFrame } from '@/components/site-frame';
import {
  publicSiteContent,
  publicSiteMetadata,
} from '@/data/public-site-content';
import { scrollToSection } from '@/lib/scroll-to-section';

// Expo Link's asChild target is a DOM prop; RN Web Pressable forwards it via hrefAttrs.
const externalLinkWebProps = Platform.select({
  web: { hrefAttrs: { target: '_blank', rel: 'noopener noreferrer' } },
  default: {},
});

// Route restoration may remount the homepage within the same document. Effects
// never run during static rendering, so initial HTML and hydration still arrive.
let hasShownHeroArrival = false;

function PageSection({
  children,
  id,
  number,
  title,
}: {
  children: ReactNode;
  id: string;
  number: string;
  title: string;
}) {
  return (
    <View nativeID={id} className="gap-5 border-t border-line pt-8 md:flex-row md:justify-between md:gap-0 md:pt-14">
      <Text
        accessibilityRole="header"
        aria-level={2}
        accessibilityLabel={title}
        className="section-focus-target self-start font-body-semibold text-base leading-6 text-accent tracking-tight md:w-[30%]">
        {number}{'   '}{title}
      </Text>
      <View className="min-w-0 md:w-[67%]">{children}</View>
    </View>
  );
}

function PrimaryEmailAction({
  href,
  label,
}: {
  href: Href;
  label: string;
}) {
  return (
    <Link href={href} asChild>
      <Pressable
        className="motion-primary-contact cursor-pointer rounded-full bg-accent px-6 py-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas">
        <Text className="font-body-semibold text-base text-canvas">{label}</Text>
      </Pressable>
    </Link>
  );
}

function InferenceComparison() {
  const timings = publicSiteContent.publishedWork.publication.inference;
  const longest = Math.max(...timings.map(({ seconds }) => seconds));
  return (
    <View className="max-w-2xl gap-4">
      <Text className="font-body-semibold text-base text-ink">Mean CPU inference time</Text>
      {timings.map(({ method, seconds }) => (
        <View key={method} className="gap-2">
          <View className="flex-row flex-wrap justify-between gap-2">
            <Text className="font-body-medium text-sm text-ink">{method}</Text>
            <Text className="font-mono text-sm text-ink">{seconds} s</Text>
          </View>
          <View className="h-2 bg-wash">
            <View className="h-full bg-accent" style={{ width: `${100 * seconds / longest}%` }} />
          </View>
        </View>
      ))}
      <Text className="font-body text-sm leading-5 text-muted">
        Source: Table 2 of the paper. These times cover inference only.
      </Text>
    </View>
  );
}

function SiteFooter() {
  return (
    <View className="flex-row items-center justify-between gap-4 border-t border-line pb-2 pt-5">
      <Text className="shrink font-body text-xs text-muted">
        Joseph Tabalon · Senior Data Scientist
      </Text>
      <Link href="/#top" asChild>
        <Pressable
          className="motion-secondary-link min-h-[44px] min-w-[44px] justify-center cursor-pointer rounded-sm px-1 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
          onPress={(event) => scrollToSection('top', event)}>
          <Text className="font-body-medium text-xs text-ink underline decoration-line underline-offset-4">
            Back to top
          </Text>
        </Pressable>
      </Link>
    </View>
  );
}

export default function HomeRoute() {
  const [showHeroArrival] = useState(() => !hasShownHeroArrival);
  const { '#': fragment } = useLocalSearchParams<{ '#': string }>();

  useEffect(() => {
    if (Platform.OS === 'web') hasShownHeroArrival = true;
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'web' || !fragment) return;
    // Fragment changes can replace the route DOM. Focus its committed heading
    // after the browser completes history restoration, cancelling stale work.
    const frame = requestAnimationFrame(() => scrollToSection(fragment));
    return () => cancelAnimationFrame(frame);
  }, [fragment]);

  const profilePageStructuredData = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: publicSiteMetadata.canonicalUrl,
    name: publicSiteMetadata.title,
    description: publicSiteMetadata.description,
    mainEntity: {
      '@type': 'Person',
      name: publicSiteContent.name,
      url: publicSiteMetadata.canonicalUrl,
      jobTitle: publicSiteContent.role,
      image: publicSiteMetadata.portraitUrl,
      sameAs: [
        publicSiteContent.contact.linkedInHref,
        publicSiteMetadata.githubProfileUrl,
      ],
    },
  };

  return (
    <>
      <Head>
        <title>{publicSiteMetadata.title}</title>
        <meta name="description" content={publicSiteMetadata.description} />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href={publicSiteMetadata.canonicalUrl} />

        <meta property="og:type" content="website" />
        <meta property="og:title" content={publicSiteMetadata.title} />
        <meta property="og:description" content={publicSiteMetadata.description} />
        <meta property="og:url" content={publicSiteMetadata.canonicalUrl} />
        <meta property="og:image" content={publicSiteMetadata.socialPreviewUrl} />
        <meta property="og:image:type" content="image/png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content={publicSiteMetadata.socialPreviewAlt} />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={publicSiteMetadata.title} />
        <meta name="twitter:description" content={publicSiteMetadata.description} />
        <meta name="twitter:image" content={publicSiteMetadata.socialPreviewUrl} />
        <meta name="twitter:image:alt" content={publicSiteMetadata.socialPreviewAlt} />

        <script type="application/ld+json">
          {JSON.stringify(profilePageStructuredData)}
        </script>
      </Head>
      <SiteFrame navigation={publicSiteContent.navigation} footer={<SiteFooter />}>
        <View className="gap-10 md:gap-16">
          <View
            nativeID="top"
            className={`${showHeroArrival ? 'motion-hero-entrance ' : ''}gap-6 md:flex-row md:items-center md:justify-between md:gap-0`}>
            <View className="w-full md:w-[45%]">
              <PortraitImage />
            </View>
            <View className="w-full items-start gap-5 md:w-[49%] md:gap-7">
              <Text className="font-body-semibold text-base text-accent tracking-tight">
                {publicSiteContent.role}
              </Text>
              <Text
                accessibilityRole="header"
                accessibilityLabel={publicSiteContent.name}
                aria-level={1}
                className="hero-name section-focus-target font-body-semibold text-[64px] leading-[64px] text-ink">
                {publicSiteContent.name}<Text className="text-accent">.</Text>
              </Text>
              <Text className="hero-summary max-w-[450px] font-body text-base leading-6 text-muted tracking-tight md:text-lg md:leading-7">
                {publicSiteContent.hero.valueProposition}
              </Text>
              <PrimaryEmailAction
                href={publicSiteContent.hero.emailHref}
                label={publicSiteContent.hero.emailLabel}
              />
            </View>
          </View>

          <PageSection
            number="01"
            id={publicSiteContent.publishedWork.id}
            title={publicSiteContent.publishedWork.title}>
            <View className="gap-6">
              <View className="max-w-3xl gap-4">
                <Text className="font-mono-medium text-xs uppercase text-accent tracking-whisper">
                  {publicSiteContent.publishedWork.publication.name}
                </Text>
                <Text className="section-title font-body-semibold text-3xl text-ink">
                  {publicSiteContent.publishedWork.publication.summary}
                </Text>
                <Text className="font-mono text-xs leading-5 text-muted">
                  {publicSiteContent.publishedWork.publication.publicationMeta}
                </Text>
                <Text className="max-w-2xl font-body text-[15px] leading-7 text-muted">
                  {publicSiteContent.publishedWork.publication.contribution}
                </Text>
              </View>

              <InferenceComparison />
              <Text className="max-w-2xl font-body text-sm leading-6 text-muted">
                {publicSiteContent.publishedWork.publication.publicationTitle}
              </Text>
              <View className="flex-row flex-wrap gap-x-6 gap-y-1">
                {publicSiteContent.publishedWork.publication.links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    asChild>
                    <Pressable
                      {...externalLinkWebProps}
                      className="motion-secondary-link min-h-[44px] min-w-[44px] justify-center cursor-pointer self-start max-w-full rounded-sm py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas">
                      <Text className="font-body-medium text-sm leading-5 text-ink underline decoration-line underline-offset-4">
                        {link.label}
                      </Text>
                    </Pressable>
                  </Link>
                ))}
              </View>
            </View>
          </PageSection>

          <PageSection
            number="02"
            id={publicSiteContent.careerSnapshot.id}
            title={publicSiteContent.careerSnapshot.title}>
            <View className="gap-6">
              {publicSiteContent.careerSnapshot.entries.map((entry, index) => (
                <View
                  key={entry.organization}
                  className={`gap-3 lg:flex-row lg:gap-10 ${
                    index > 0 ? 'border-t border-line pt-6' : ''
                  }`}>
                  <View className="gap-1 lg:w-64">
                    <Text className="font-body-semibold text-lg leading-6 text-ink">
                      {entry.organization}
                    </Text>
                    <Text className="font-body-medium text-sm leading-5 text-muted">
                      {entry.role}
                    </Text>
                    <Text className="pt-1 font-mono text-[11px] uppercase text-accent tracking-[0.12em]">
                      {entry.period}
                    </Text>
                  </View>

                  <View className="max-w-2xl lg:flex-1 items-start gap-2">
                    <Text className="font-body text-[15px] leading-7 text-muted">
                      {entry.description}
                    </Text>
                    {entry.link ? (
                      <Link href={entry.link.href} asChild>
                        <Pressable
                          className="motion-secondary-link min-h-[44px] min-w-[44px] justify-center cursor-pointer rounded-sm py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
                          onPress={(event) => scrollToSection(publicSiteContent.publishedWork.id, event)}>
                          <Text className="font-body-medium text-sm text-ink underline decoration-line underline-offset-4">
                            {entry.link.label}
                          </Text>
                        </Pressable>
                      </Link>
                    ) : null}
                  </View>
                </View>
              ))}

              <View className="gap-2 border-t border-line pt-6">
                <Text className="font-body-semibold text-xs uppercase text-accent tracking-[0.14em] md:w-56">
                  {publicSiteContent.careerSnapshot.education.label}
                </Text>
                <Text className="max-w-3xl font-body text-sm leading-6 text-ink">
                  {publicSiteContent.careerSnapshot.education.description}
                </Text>
              </View>
            </View>
          </PageSection>

          <PageSection
            number="03"
            id={publicSiteContent.about.id}
            title={publicSiteContent.about.title}>
            <View className="max-w-3xl gap-4">
              <Text className="section-title font-body-semibold text-3xl text-ink">
                {publicSiteContent.about.question}
              </Text>
              {publicSiteContent.about.paragraphs.map((paragraph) => (
                <Text
                  key={paragraph}
                  className="font-body text-base leading-7 text-muted md:text-lg md:leading-8">
                  {paragraph}
                </Text>
              ))}
            </View>
          </PageSection>

          <PageSection
            number="04"
            id={publicSiteContent.contact.id}
            title={publicSiteContent.contact.title}>
            <View className="gap-6">
              <View className="min-w-0 max-w-2xl gap-5">
                <Text className="section-title font-body-semibold text-3xl text-ink">
                  {publicSiteContent.contact.description}
                </Text>
                <Text className="font-body-medium text-sm text-ink">
                  {publicSiteContent.contact.emailAddress}
                </Text>
              </View>

              <View className="flex-row flex-wrap items-center gap-6">
                <PrimaryEmailAction
                  href={publicSiteContent.contact.emailHref}
                  label={publicSiteContent.contact.emailLabel}
                />
                <Link
                  href={publicSiteContent.contact.linkedInHref}
                  target="_blank"
                  asChild>
                  <Pressable
                    {...externalLinkWebProps}
                    className="motion-secondary-link min-h-[44px] min-w-[44px] justify-center cursor-pointer rounded-sm py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas">
                    <Text className="font-body-medium text-sm text-ink underline decoration-line underline-offset-4">
                      {publicSiteContent.contact.linkedInLabel}
                    </Text>
                  </Pressable>
                </Link>
              </View>
            </View>
          </PageSection>
        </View>
      </SiteFrame>
    </>
  );
}
