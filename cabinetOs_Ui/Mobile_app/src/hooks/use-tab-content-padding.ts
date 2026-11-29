import { useBottomTabBarHeight } from 'expo-router/tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * Hauteur minimale de la barre d'onglets personnalisée :
 * 8 px de padding supérieur du conteneur + 70 px de hauteur de la barre.
 */
const TAB_BAR_BODY_HEIGHT = 78;

/** Espacement réservé au bouton RDV surélevé et à son ombre. */
const RAISED_BUTTON_CLEARANCE = 18;

/** Padding respirant conservé sur les appareils sans inset inférieur. */
const MIN_BOTTOM_INSET = 10;

/**
 * Calcule l'espace à réserver en bas du contenu des écrans d'onglets.
 *
 * La hauteur de la barre est mesurée via le contexte React Navigation (voir
 * MedosTabBar) et complétée par le safe area inférieur. Le résultat garantit
 * que le dernier élément d'un ScrollView n'est jamais masqué par la barre ni
 * par le bouton central surélevé, quelle que soit la taille de l'écran.
 */
export function useTabContentBottomPadding(): number {
  const measuredTabBarHeight = useBottomTabBarHeight();
  const insets = useSafeAreaInsets();

  const expectedTabBarHeight =
    TAB_BAR_BODY_HEIGHT + Math.max(insets.bottom, MIN_BOTTOM_INSET);

  return Math.max(measuredTabBarHeight, expectedTabBarHeight) + RAISED_BUTTON_CLEARANCE;
}
