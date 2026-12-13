import type { ReactNode } from 'react';
import { Link, type Href } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { scrollToSection } from '@/lib/scroll-to-section';

interface SiteFrameProps {
  navigation: readonly { label: string; targetId: string }[];
  children?: ReactNode;
  footer?: ReactNode;
}

function NavLink({ label, targetId }: { label: string; targetId: string }) {
  const href = `/#${targetId}` as Href;

  return (
    <Link href={href} asChild>
      <Pressable
        className="motion-navigation min-h-[44px] min-w-[44px] justify-center cursor-pointer rounded-md px-2 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas md:px-3"
        onPress={(event) => scrollToSection(targetId, event)}>
        <Text className="font-body-medium text-[13px] text-ink md:text-sm">
          {label}
        </Text>
      </Pressable>
    </Link>
  );
}

export function SiteFrame({ navigation, children, footer }: SiteFrameProps) {
  return (
    <SafeAreaView className="flex-1 bg-canvas">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="mx-auto max-w-[1320px] w-[90%] pb-10 pt-3 md:pt-5">
          <View
            role="banner"
            className="flex-row flex-wrap items-center justify-between gap-2 border-b border-line pb-3 md:gap-4 md:pb-5">
            <Text className="shrink font-body-semibold text-[30px] leading-9 text-ink tracking-[-0.08em]">
              JT<Text className="text-accent">.</Text>
            </Text>

            <View role="navigation" className="max-w-full flex-row flex-wrap gap-0.5 md:gap-1">
              {navigation.map((item) => (
                <NavLink
                  key={item.targetId}
                  label={item.label}
                  targetId={item.targetId}
                />
              ))}
            </View>
          </View>

          <View role="main" className="mt-6 md:mt-16">
            {children}
          </View>
          {footer ? (
            <View role="contentinfo" className="mt-10 md:mt-16">
              {footer}
            </View>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
