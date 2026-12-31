import React, { Suspense, lazy } from 'react';
import { Routes, Route, useParams } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { CommandPalette } from './components/layout/CommandPalette';
import { ToastContainer } from './components/common/ToastContainer';
import { AppLoader } from './components/layout/AppLoader';
import { UpdateNotifier } from './components/common/UpdateNotifier';
import { CrystalAuroraBackground } from './components/common/CrystalAuroraBackground';
import { ErrorBoundary } from './components/common/ErrorBoundary';

// Lazy-loaded Tool Components (reduces initial JS payload)
// 1. Format
const JsonTool = lazy(() => import('./tools/format/JsonTool').then((m) => ({ default: m.JsonTool })));
const SqlTool = lazy(() => import('./tools/format/SqlTool').then((m) => ({ default: m.SqlTool })));
const XmlHtmlTool = lazy(() => import('./tools/format/XmlHtmlTool').then((m) => ({ default: m.XmlHtmlTool })));
const DiffTool = lazy(() => import('./tools/format/DiffTool').then((m) => ({ default: m.DiffTool })));

// 2. Encode
const Base64Tool = lazy(() => import('./tools/encode/Base64Tool').then((m) => ({ default: m.Base64Tool })));
const UrlTool = lazy(() => import('./tools/encode/UrlTool').then((m) => ({ default: m.UrlTool })));
const JwtTool = lazy(() => import('./tools/encode/JwtTool').then((m) => ({ default: m.JwtTool })));
const HtmlEntityTool = lazy(() => import('./tools/encode/HtmlEntityTool').then((m) => ({ default: m.HtmlEntityTool })));
const UnicodeTool = lazy(() => import('./tools/encode/UnicodeTool').then((m) => ({ default: m.UnicodeTool })));

// 3. Crypto
const HashTool = lazy(() => import('./tools/crypto/HashTool').then((m) => ({ default: m.HashTool })));
const SymmetricTool = lazy(() => import('./tools/crypto/SymmetricTool').then((m) => ({ default: m.SymmetricTool })));
const RsaTool = lazy(() => import('./tools/crypto/RsaTool').then((m) => ({ default: m.RsaTool })));
const PasswordTool = lazy(() => import('./tools/crypto/PasswordTool').then((m) => ({ default: m.PasswordTool })));

// 4. DevOps & Network
const CronTool = lazy(() => import('./tools/devops/CronTool').then((m) => ({ default: m.CronTool })));
const TimestampTool = lazy(() => import('./tools/devops/TimestampTool').then((m) => ({ default: m.TimestampTool })));
const RegexTool = lazy(() => import('./tools/devops/RegexTool').then((m) => ({ default: m.RegexTool })));
const SubnetTool = lazy(() => import('./tools/devops/SubnetTool').then((m) => ({ default: m.SubnetTool })));
const CurlTool = lazy(() => import('./tools/devops/CurlTool').then((m) => ({ default: m.CurlTool })));
const HttpStatusTool = lazy(() => import('./tools/devops/HttpStatusTool').then((m) => ({ default: m.HttpStatusTool })));

// 5. Graphic & CSS
const QrTool = lazy(() => import('./tools/graphic/QrTool').then((m) => ({ default: m.QrTool })));
const ColorTool = lazy(() => import('./tools/graphic/ColorTool').then((m) => ({ default: m.ColorTool })));
const ImageStudioTool = lazy(() => import('./tools/graphic/ImageStudioTool').then((m) => ({ default: m.ImageStudioTool })));
const CssGradientTool = lazy(() => import('./tools/graphic/CssGradientTool').then((m) => ({ default: m.CssGradientTool })));
const TextInspectorTool = lazy(() => import('./tools/graphic/TextInspectorTool').then((m) => ({ default: m.TextInspectorTool })));
const AnimationCurveTool = lazy(() => import('./tools/graphic/AnimationCurveTool').then((m) => ({ default: m.AnimationCurveTool })));
const CssLayoutTool = lazy(() => import('./tools/graphic/CssLayoutTool').then((m) => ({ default: m.CssLayoutTool })));
const SvgEditorTool = lazy(() => import('./tools/graphic/SvgEditorTool').then((m) => ({ default: m.SvgEditorTool })));
const WaveGeneratorTool = lazy(() => import('./tools/graphic/WaveGeneratorTool').then((m) => ({ default: m.WaveGeneratorTool })));
const CurveFittingTool = lazy(() => import('./tools/graphic/CurveFittingTool').then((m) => ({ default: m.CurveFittingTool })));

const ToolLoadingFallback: React.FC = () => {
  const { t } = useApp();
  return (
    <div className="flex-1 flex items-center justify-center p-6 text-xs text-slate-400 dark:text-slate-500">
      {t('app.loading')}
    </div>
  );
};

const MainContent: React.FC = () => {
  const { activeToolId, crystalGlass, t } = useApp();
  const { toolId: routeToolId } = useParams<{ toolId?: string }>();
  const effectiveId = routeToolId || activeToolId || 'json-formatter';

  const renderTool = () => {
    switch (effectiveId) {
      // 1. Format & Code
      case 'json-formatter':
        return <JsonTool />;
      case 'sql-formatter':
        return <SqlTool />;
      case 'xml-html-formatter':
        return <XmlHtmlTool />;
      case 'code-diff':
      case 'diff-viewer':
        return <DiffTool />;

      // 2. Encode & Decode
      case 'base64-converter':
        return <Base64Tool />;
      case 'url-encoder':
        return <UrlTool />;
      case 'jwt-debugger':
        return <JwtTool />;
      case 'html-entity':
        return <HtmlEntityTool />;
      case 'unicode-ascii':
        return <UnicodeTool />;

      // 3. Crypto & Security
      case 'hash-calculator':
        return <HashTool />;
      case 'symmetric-crypto':
        return <SymmetricTool />;
      case 'rsa-crypto':
        return <RsaTool />;
      case 'password-generator':
        return <PasswordTool />;

      // 4. Network & DevOps
      case 'cron-parser':
        return <CronTool />;
      case 'timestamp-converter':
        return <TimestampTool />;
      case 'regex-tester':
        return <RegexTool />;
      case 'ip-subnet-calculator':
      case 'cidr-calculator':
        return <SubnetTool />;
      case 'curl-to-code':
      case 'curl-converter':
        return <CurlTool />;
      case 'http-status':
        return <HttpStatusTool />;

      // 5. Graphic & CSS
      case 'qrcode-tool':
      case 'qrcode-generator':
        return <QrTool />;
      case 'color-converter':
        return <ColorTool />;
      case 'image-studio':
      case 'image-compressor':
        return <ImageStudioTool />;
      case 'css-gradient':
      case 'css-shadow':
        return <CssGradientTool />;
      case 'text-inspector':
      case 'text-count':
        return <TextInspectorTool />;
      case 'animation-curve':
      case 'bezier-curve':
        return <AnimationCurveTool />;
      case 'css-layout':
      case 'grid-layout':
        return <CssLayoutTool />;
      case 'svg-editor':
        return <SvgEditorTool />;
      case 'wave-generator':
        return <WaveGeneratorTool />;
      case 'curve-fitting':
      case 'curve-fit':
      case 'equation-fitting':
        return <CurveFittingTool />;

      default:
        return <JsonTool />;
    }
  };

  return (
    <main
      className={`flex-1 flex flex-col min-w-0 h-full overflow-hidden transition-colors duration-200 ${
        crystalGlass ? 'bg-transparent' : 'bg-slate-50 dark:bg-slate-950'
      }`}
    >
      <ErrorBoundary
        key={effectiveId}
        fallbackTitle={t('app.errorTitle')}
        unknownErrorLabel={t('app.errorUnknown')}
        retryLabel={t('app.retry')}
      >
        <Suspense fallback={<ToolLoadingFallback />}>
          {renderTool()}
        </Suspense>
      </ErrorBoundary>
    </main>
  );
};

function AppLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const { crystalGlass } = useApp();

  return (
    <div
      className={`relative flex flex-col h-dvh w-full overflow-hidden text-slate-900 dark:text-slate-100 font-sans selection:bg-[rgba(var(--primary-rgb),0.2)] transition-colors duration-200 ${
        crystalGlass ? 'bg-slate-100/60 dark:bg-[#070b14]/75' : 'bg-slate-50 dark:bg-slate-950'
      }`}
    >
      <CrystalAuroraBackground />
      <Header onMobileMenuClick={() => setMobileMenuOpen(true)} />
      <div className="flex flex-1 min-h-0 overflow-hidden relative z-10">
        <Sidebar
          mobileOpen={mobileMenuOpen}
          onMobileClose={() => setMobileMenuOpen(false)}
        />
        <Routes>
          <Route path="/tools/:toolId" element={<MainContent />} />
          <Route path="/" element={<MainContent />} />
          <Route path="*" element={<MainContent />} />
        </Routes>
      </div>
      <CommandPalette />
      <ToastContainer />
      <UpdateNotifier />
    </div>
  );
}

export function App() {
  return (
    <AppProvider>
      <AppLoader>
        <AppLayout />
      </AppLoader>
    </AppProvider>
  );
}

export default App;
