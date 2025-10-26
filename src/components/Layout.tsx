import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Package, 
  ShoppingCart, 
  ClipboardList,
  Kanban,
  Download,
  Upload,
  History,
  RotateCcw
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useStore } from '@/store/useStore';
import { toast } from 'sonner';
import { saveAs } from 'file-saver';

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Clientes', href: '/clientes', icon: Users },
  { name: 'Produtos', href: '/produtos', icon: Package },
  { name: 'Pedidos', href: '/pedidos', icon: ShoppingCart },
  { name: 'OPs', href: '/ops', icon: ClipboardList },
  { name: 'Kanban', href: '/kanban', icon: Kanban },
];

export const Layout = () => {
  const location = useLocation();
  const { exportJSON, importJSON, resetToSeed } = useStore();
  const [commits, setCommits] = useState<Array<{ id: string; message: string; date: string }>>([]);
  const [showVersions, setShowVersions] = useState(false);

  useEffect(() => {
    // Carregar histórico de commits quando o componente montar
    const loadCommits = async () => {
      try {
        const process = await new Promise<string>((resolve) => {
          const command = 'git log --pretty=format:"%h|%s|%ad" --date=short';
          const child = require('child_process').exec(command, (error: any, stdout: string) => {
            if (error) {
              console.error('Erro ao carregar commits:', error);
              resolve('');
            } else {
              resolve(stdout);
            }
          });
        });

        const commitsList = process
          .split('\n')
          .filter(Boolean)
          .map((line) => {
            const [id, message, date] = line.split('|');
            return { id, message, date };
          });

        setCommits(commitsList);
      } catch (error) {
        console.error('Erro ao carregar commits:', error);
      }
    };

    loadCommits();
  }, []);

  const handleVersionChange = async (commitId: string) => {
    try {
      const command = `git reset --hard ${commitId}`;
      await new Promise<void>((resolve, reject) => {
        require('child_process').exec(command, (error: any) => {
          if (error) {
            reject(error);
          } else {
            resolve();
          }
        });
      });
      
      toast.success('Versão alterada com sucesso! Recarregue a página para ver as mudanças.');
      setShowVersions(false);
    } catch (error) {
      toast.error('Erro ao mudar versão');
    }
  };

  const handleReset = () => {
    try {
      resetToSeed();
      toast.success('Dados restaurados com sucesso!');
    } catch (error) {
      toast.error('Erro ao restaurar dados');
    }
  };

  const handleExport = () => {
    try {
      const json = exportJSON();
      const blob = new Blob([json], { type: 'application/json' });
      saveAs(blob, `inovelite-backup-${new Date().toISOString().split('T')[0]}.json`);
      toast.success('Dados exportados com sucesso!');
    } catch (error) {
      toast.error('Erro ao exportar dados');
    }
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const json = event.target?.result as string;
          importJSON(json);
          toast.success('Dados importados com sucesso!');
        } catch (error) {
          toast.error('Erro ao importar dados');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-primary text-primary-foreground shadow-lg sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center space-x-2">
              <Package className="h-8 w-8" />
              <span className="text-2xl font-bold">InoveLite</span>
            </Link>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleExport}
                className="bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/20"
              >
                <Download className="h-4 w-4 mr-2" />
                Exportar
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleImport}
                className="bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/20"
              >
                <Upload className="h-4 w-4 mr-2" />
                Importar
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleReset}
                className="bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/20"
              >
                Restaurar Dados
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowVersions(!showVersions)}
                className="bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/20"
              >
                <History className="h-4 w-4 mr-2" />
                Versões
              </Button>
            </div>
          </div>
        </div>

        {/* Menu de Versões */}
        {showVersions && (
          <div className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-lg border p-4 z-50">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-lg">Histórico de Versões</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowVersions(false)}
                className="hover:bg-destructive/10"
              >
                ✕
              </Button>
            </div>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {commits.map((commit) => (
                <div
                  key={commit.id}
                  className="p-3 hover:bg-muted rounded-md cursor-pointer flex items-center justify-between"
                  onClick={() => handleVersionChange(commit.id)}
                >
                  <div>
                    <div className="font-medium">{commit.message}</div>
                    <div className="text-sm text-muted-foreground">
                      {commit.date} • {commit.id}
                    </div>
                  </div>
                  <RotateCcw className="h-4 w-4 opacity-0 group-hover:opacity-100" />
                </div>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Navigation */}
      <nav className="bg-card border-b sticky top-16 z-40">
        <div className="container mx-auto px-4">
          <div className="flex space-x-1 overflow-x-auto">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href || 
                               (item.href !== '/' && location.pathname.startsWith(item.href));
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`
                    flex items-center px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap
                    ${
                      isActive
                        ? 'border-primary text-primary'
                        : 'border-transparent text-muted-foreground hover:text-foreground hover:border-muted'
                    }
                  `}
                >
                  <item.icon className="h-4 w-4 mr-2" />
                  {item.name}
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      {/* Sem botão de seed em dev */}

      <main className="flex-1 bg-muted/30">
        <div className="container mx-auto px-4 py-6">
          {children}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-card border-t py-4">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>InoveLite © 2025 - Sistema de Gestão de Produção</p>
        </div>
      </footer>
    </div>
  );
};
