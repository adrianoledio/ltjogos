import React from 'react';

interface GameBackgroundStageProps {
  /** Imagem (URL, caminho local ou base64) para o fundo do salão (página externa) */
  salonBg?: string;
  /** Imagem fallback para o fundo do salão caso salonBg esteja vazio */
  fallbackSalonBg?: string;
  /** Imagem ou cor CSS para o fundo interno da máquina (container central) */
  machineBg?: string;
  /** Imagem fallback opcional para o fundo interno da máquina */
  fallbackMachineBg?: string;
  /** Cor base de fundo do container da máquina quando não houver imagem */
  machineBaseClass?: string;
  /** Opacidade do escurecimento sobre a imagem do salão (0 a 1) */
  salonScrimClass?: string;
  /** Classe de desfoque/escala para o fundo do salão (padrão blur-sm scale-102) */
  salonBlurClass?: string;
  /** Opacidade do escurecimento sobre a imagem da máquina (0 a 1) */
  machineScrimClass?: string;
  /** Largura máxima do container da máquina no desktop */
  maxWidthClass?: string;
  /** Classe extra para o wrapper principal */
  className?: string;
  /** Elementos posicionados em tela cheia fora da caixa da máquina (GameLoader, modais globais, etc.) */
  overlays?: React.ReactNode;
  children: React.ReactNode;
}

export function isImageBackground(value?: string | null): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  return (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('data:image/')
  );
}

export const GameBackgroundStage: React.FC<GameBackgroundStageProps> = ({
  salonBg,
  fallbackSalonBg,
  machineBg,
  fallbackMachineBg,
  machineBaseClass = 'bg-slate-950/90',
  salonScrimClass = 'bg-black/45',
  salonBlurClass = 'blur-sm scale-102',
  machineScrimClass = 'bg-gradient-to-b from-black/45 via-black/20 to-black/65',
  maxWidthClass = 'max-w-[440px]',
  className = '',
  overlays,
  children,
}) => {
  const resolvedSalonImage = isImageBackground(salonBg)
    ? salonBg!.trim()
    : isImageBackground(fallbackSalonBg)
      ? fallbackSalonBg!.trim()
      : '';

  const resolvedMachineImage = isImageBackground(machineBg)
    ? machineBg!.trim()
    : isImageBackground(fallbackMachineBg)
      ? fallbackMachineBg!.trim()
      : resolvedSalonImage;

  const machineColorTint =
    !resolvedMachineImage && machineBg && !isImageBackground(machineBg)
      ? machineBg.trim()
      : undefined;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#040308] text-white select-none overflow-hidden h-screen w-screen ${className}`}
    >
      {/* CAMADA 1: Imagem de Fundo do Salão (Página Externa) */}
      {resolvedSalonImage ? (
        <div
          className={`absolute inset-0 z-0 bg-cover bg-center bg-no-repeat pointer-events-none ${salonBlurClass}`}
          style={{ backgroundImage: `url("${resolvedSalonImage}")` }}
        />
      ) : (
        <div
          className="absolute inset-0 z-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 20% 20%, rgba(124, 58, 237, 0.16), transparent 45%), radial-gradient(circle at 80% 80%, rgba(234, 179, 8, 0.14), transparent 45%), linear-gradient(180deg, #090612 0%, #030206 100%)',
          }}
        />
      )}
      <div className={`absolute inset-0 z-0 pointer-events-none ${salonScrimClass}`} />

      {/* CAMADA 2: Container Central da Máquina com Fundo Próprio Separado */}
      <div
        className={`relative z-10 w-full ${maxWidthClass} h-full md:h-[min(95vh,920px)] md:rounded-3xl overflow-hidden flex flex-col justify-between shadow-[0_0_60px_rgba(0,0,0,0.92)] md:border md:border-amber-500/25 ${
          resolvedMachineImage ? 'bg-black' : machineBaseClass
        }`}
      >
        {/* Fundo próprio da máquina (imagem ou cor) */}
        {resolvedMachineImage ? (
          <>
            <div
              className="absolute inset-0 z-0 bg-cover bg-[center_top] bg-no-repeat pointer-events-none"
              style={{ backgroundImage: `url("${resolvedMachineImage}")` }}
            />
            <div className={`absolute inset-0 z-0 pointer-events-none ${machineScrimClass}`} />
          </>
        ) : machineColorTint ? (
          <div
            className="absolute inset-0 z-0 pointer-events-none"
            style={{ backgroundColor: machineColorTint }}
          />
        ) : null}

        {/* Conteúdo interativo da máquina */}
        <div className="relative z-10 flex-1 flex flex-col justify-between overflow-hidden h-full">
          {children}
        </div>
      </div>

      {/* Modais / Loaders em tela cheia fora do container recortado */}
      {overlays}
    </div>
  );
};
