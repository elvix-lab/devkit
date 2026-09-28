import React from 'react';
import { Routes, Route, Navigate, useParams } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { CommandPalette } from './components/layout/CommandPalette';
import { ToastContainer } from './components/common/ToastContainer';
import { AppLoader } from './components/layout/AppLoader';
import { UpdateNotifier } from './components/common/UpdateNotifier';
import { CrystalAuroraBackground } from './components/common/CrystalAuroraBackground';

// Tool Components
// 1. Format
import { JsonTool } from './tools/format/JsonTool';
import { SqlTool } from './tools/format/SqlTool';
import { XmlHtmlTool } from './tools/format/XmlHtmlTool';
import { DiffTool } from './tools/format/DiffTool';

// 2. Encode
import { Base64Tool } from './tools/encode/Base64Tool';
import { UrlTool } from './tools/encode/UrlTool';
import { JwtTool } from './tools/encode/JwtTool';
import { HtmlEntityTool } from './tools/encode/HtmlEntityTool';
import { UnicodeTool } from './tools/encode/UnicodeTool';

// 3. Crypto
import { HashTool } from './tools/crypto/HashTool';
import { SymmetricTool } from './tools/crypto/SymmetricTool';
import { RsaTool } from './tools/crypto/RsaTool';
import { PasswordTool } from './tools/crypto/PasswordTool';

// 4. DevOps & Network
import { CronTool } from './tools/devops/CronTool';
import { TimestampTool } from './tools/devops/TimestampTool';
import { RegexTool } from './tools/devops/RegexTool';
import { SubnetTool } from './tools/devops/SubnetTool';
import { CurlTool } from './tools/devops/CurlTool';
import { HttpStatusTool } from './tools/devops/HttpStatusTool';

// 5. Graphic & CSS
import { QrTool } from './tools/graphic/QrTool';
import { ColorTool } from './tools/graphic/ColorTool';
import { ImageStudioTool } from './tools/graphic/ImageStudioTool';
import { CssGradientTool } from './tools/graphic/CssGradientTool';
import { TextInspectorTool } from './tools/graphic/TextInspectorTool';
import { AnimationCurveTool } from './tools/graphic/AnimationCurveTool';
import { CssLayoutTool } from './tools/graphic/CssLayoutTool';
import { SvgEditorTool } from './tools/graphic/SvgEditorTool';
import { WaveGeneratorTool } from './tools/graphic/WaveGeneratorTool';
import { CurveFittingTool } from './tools/graphic/CurveFittingTool';

const MainContent: React.FC = () => {
  const { activeToolId, crystalGlass } = useApp();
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
      className={`flex-1 flex flex-col min-w-0 h-full overflow-hidden transition-colors duration-300 ${
        crystalGlass ? 'bg-transparent' : 'bg-slate-50 dark:bg-slate-950'
      }`}
    >
      {renderTool()}
    </main>
  );
};

function AppLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const { crystalGlass } = useApp();

  return (
    <div
      className={`relative flex flex-col h-screen w-screen overflow-hidden text-slate-900 dark:text-slate-100 font-sans selection:bg-emerald-500/20 selection:text-emerald-700 dark:selection:text-emerald-300 transition-colors duration-300 ${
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
