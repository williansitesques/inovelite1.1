import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useStore } from '@/store/useStore';
import { AlertCircle, CheckCircle2, Clock, Package, TrendingUp, Users } from 'lucide-react';
import { format, differenceInHours, isPast, subDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function Dashboard() {
  const { pedidos, ops } = useStore();

  const activeOrders = pedidos.filter((p) => p.status !== 'Entregue').length;
  const activeOps = ops.filter((op) => op.publicada).length;
  
  const runningStages = ops
    .flatMap((op) => op.stages)
    .filter((s) => s.status === 'Em Execução').length;

  const finishedLast7Days = pedidos.filter((p) => {
    if (p.status !== 'Concluído' && p.status !== 'Entregue') return false;
    const updatedDate = new Date(p.updatedAt);
    return updatedDate >= subDays(new Date(), 7);
  }).length;

  const overdueOps = ops.filter((op) => {
    if (!op.publicada) return false;
    const sla = new Date(op.slaISO);
    return isPast(sla);
  });

  const soonDueOps = ops.filter((op) => {
    if (!op.publicada) return false;
    const sla = new Date(op.slaISO);
    const hoursLeft = differenceInHours(sla, new Date());
    return hoursLeft > 0 && hoursLeft <= 24;
  });

  const thirdPartyStages = ops
    .flatMap((op) => op.stages)
    .filter((s) => s.kind === 'Terceirizada' && s.status !== 'Finalizado').length;

  const stats = [
    {
      title: 'Pedidos Ativos',
      value: activeOrders,
      icon: Package,
      color: 'text-info',
      bgColor: 'bg-info/10',
    },
    {
      title: 'OPs Ativas',
      value: activeOps,
      icon: Users,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      title: 'Em Execução',
      value: runningStages,
      icon: TrendingUp,
      color: 'text-warning',
      bgColor: 'bg-warning/10',
    },
    {
      title: 'Finalizados (7 dias)',
      value: finishedLast7Days,
      icon: CheckCircle2,
      color: 'text-success',
      bgColor: 'bg-success/10',
    },
    {
      title: 'Atrasados',
      value: overdueOps.length,
      icon: AlertCircle,
      color: 'text-destructive',
      bgColor: 'bg-destructive/10',
    },
    {
      title: 'Em Terceirização',
      value: thirdPartyStages,
      icon: Clock,
      color: 'text-secondary',
      bgColor: 'bg-secondary/10',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Visão geral do sistema de produção</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {stats.map((stat) => (
          <Card key={stat.title} className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Alerts */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Overdue */}
        <Card className="border-destructive/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              OPs Atrasadas
            </CardTitle>
            <CardDescription>SLA ultrapassado</CardDescription>
          </CardHeader>
          <CardContent>
            {overdueOps.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhuma OP atrasada</p>
            ) : (
              <div className="space-y-2">
                {overdueOps.map((op) => {
                  const hoursOverdue = Math.abs(differenceInHours(new Date(op.slaISO), new Date()));
                  return (
                    <div
                      key={op.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-destructive/5 border border-destructive/20"
                    >
                      <div>
                        <p className="font-medium">{op.id}</p>
                        <p className="text-sm text-muted-foreground">{op.clientName}</p>
                      </div>
                      <Badge variant="destructive">{hoursOverdue}h atrasado</Badge>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Soon Due */}
        <Card className="border-warning/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-warning">
              <Clock className="h-5 w-5" />
              Próximas a Vencer
            </CardTitle>
            <CardDescription>SLA ≤ 24 horas</CardDescription>
          </CardHeader>
          <CardContent>
            {soonDueOps.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhuma OP próxima do vencimento</p>
            ) : (
              <div className="space-y-2">
                {soonDueOps.map((op) => {
                  const hoursLeft = differenceInHours(new Date(op.slaISO), new Date());
                  return (
                    <div
                      key={op.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-warning/5 border border-warning/20"
                    >
                      <div>
                        <p className="font-medium">{op.id}</p>
                        <p className="text-sm text-muted-foreground">{op.clientName}</p>
                      </div>
                      <Badge className="bg-warning text-warning-foreground">{hoursLeft}h restantes</Badge>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Mock Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Pedidos Finalizados por Mês</CardTitle>
          <CardDescription>Últimos 6 meses (dados demonstrativos)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-end justify-between gap-4">
            {[45, 62, 58, 73, 81, 69].map((value, i) => {
              const months = ['Ago', 'Set', 'Out', 'Nov', 'Dez', 'Jan'];
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-2">
                  <div
                    className="w-full bg-primary rounded-t-lg transition-all hover:bg-primary/80"
                    style={{ height: `${(value / 100) * 100}%` }}
                  />
                  <span className="text-xs font-medium text-muted-foreground">{months[i]}</span>
                  <span className="text-sm font-bold">{value}</span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

