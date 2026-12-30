
type FontWeight = number | string;

export function resolveFontFamily(
  fontFamily: string,
  fontWeight: FontWeight = 400,
): string {
  const weight = Number(fontWeight);

  switch (fontFamily) {
    case 'Outfit':
      if (weight >= 700) return 'OutfitBold';
      if (weight >= 600) return 'OutfitSemiBold';
      if (weight >= 500) return 'OutfitMedium';
      return 'OutfitRegular';

    case 'Commissioner':
      if (weight >= 600) return 'CommissionerSemiBold';
      return 'CommissionerRegular';

    case 'Spline Sans Mono':
      if (weight >= 700) return 'SplineSansMonoBold';
      if (weight >= 600) return 'SplineSansMonoSemiBold';
      return 'SplineSansMonoMedium';

    default:
      return fontFamily;
  }
}
