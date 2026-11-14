import SaciHero from '@assets/images/flolcore/saci/SACI.png';
import SaciArt from '@assets/images/flolcore/saci/saci-fundo.jpg';
import SaciArtMono from '@assets/images/flolcore/saci/saci-fundo-pb.jpg';
import CurupiraArt from '@assets/images/flolcore/curupira/curupira-fundo.jpg';
import CurupiraArtMono from '@assets/images/flolcore/curupira/curupira-fundo-pb.jpg';
import BoiBumbaArt from '@assets/images/flolcore/boi-bumba/boi-bumba-fundo.jpg';
import BoiBumbaArtMono from '@assets/images/flolcore/boi-bumba/boi-bumba-fundo-pb.jpg';
import BoitataArt from '@assets/images/flolcore/boitata/boitata-fundo.jpg';
import BoitataArtMono from '@assets/images/flolcore/boitata/boitata-fundo-pb.jpg';
import BotoArt from '@assets/images/flolcore/boto/boto-fundo.jpg';
import BotoArtMono from '@assets/images/flolcore/boto/boto-fundo-pb.jpg';
import CapeloboArt from '@assets/images/flolcore/capelobo/capelobo-fundo.jpg';
import CapeloboArtMono from '@assets/images/flolcore/capelobo/capelobo-fundo-pb.jpg';
import CucaArt from '@assets/images/flolcore/cuca/cuca-fundo.jpg';
import CucaArtMono from '@assets/images/flolcore/cuca/cuca-fundo-pb.jpg';
import IaraArt from '@assets/images/flolcore/iara/iara-fundo.jpg';
import IaraArtMono from '@assets/images/flolcore/iara/iara-fundo-pb.jpg';
import MulaSemCabecaArt from '@assets/images/flolcore/mula-sem-cabeca/mula-sem-cabeca-fundo.jpg';
import MulaSemCabecaArtMono from '@assets/images/flolcore/mula-sem-cabeca/mula-sem-cabeca-fundo-pb.jpg';
import CurupiraHero from '@assets/images/flolcore/curupira/curupira.png';
import IaraHero from '@assets/images/flolcore/iara/iara.png';
import CucaHero from '@assets/images/flolcore/cuca/cuca.png';
import BotoHero from '@assets/images/flolcore/boto/boto.png';
import MulaSemCabecaHero from '@assets/images/flolcore/mula-sem-cabeca/mula-sem-cabeca.png';
import BoiBumbaHero from '@assets/images/flolcore/boi-bumba/boi-bumba.png';
import BoitataHero from '@assets/images/flolcore/boitata/boitata.png';
import CapeloboHero from '@assets/images/flolcore/capelobo/capelobo.png';

export interface CharacterImages {
  hero: number;
  heroRatio: number;
  mosaic?: { back: number; front: number };
}

export const characterImages: Record<string, CharacterImages | undefined> = {
  saci: {
    hero: SaciHero,
    heroRatio: 977 / 1540,
    mosaic: { back: SaciArt, front: SaciArtMono },
  },
  curupira: {
    hero: CurupiraHero,
    heroRatio: 257 / 408,
    mosaic: { back: CurupiraArt, front: CurupiraArtMono },
  },
  iara: {
    hero: IaraHero,
    heroRatio: 280 / 346,
    mosaic: { back: IaraArt, front: IaraArtMono },
  },
  cuca: {
    hero: CucaHero,
    heroRatio: 282 / 378,
    mosaic: { back: CucaArt, front: CucaArtMono },
  },
  boto: {
    hero: BotoHero,
    heroRatio: 287 / 214,
    mosaic: { back: BotoArt, front: BotoArtMono },
  },
  'mula-sem-cabeca': {
    hero: MulaSemCabecaHero,
    heroRatio: 288 / 308,
    mosaic: { back: MulaSemCabecaArt, front: MulaSemCabecaArtMono },
  },
  'boi-bumba': {
    hero: BoiBumbaHero,
    heroRatio: 591 / 597,
    mosaic: { back: BoiBumbaArt, front: BoiBumbaArtMono },
  },
  boitata: {
    hero: BoitataHero,
    heroRatio: 495 / 599,
    mosaic: { back: BoitataArt, front: BoitataArtMono },
  },
  capelobo: {
    hero: CapeloboHero,
    heroRatio: 507 / 600,
    mosaic: { back: CapeloboArt, front: CapeloboArtMono },
  },
};
