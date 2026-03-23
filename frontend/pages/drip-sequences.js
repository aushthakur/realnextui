import { useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import toast from 'react-hot-toast';

export default function LegacyFlowsRoute() {
  const router = useRouter();

  useEffect(() => {
    toast.error('Legacy route removed. Use WA Marketing Flows.');
    router.replace('/dashboard');
  }, [router]);

  return (
    <Layout>
      <div className="container-custom py-10">
        <div className="rounded-xl border border-border bg-card p-6">
          <h1 className="text-xl font-bold text-foreground">Legacy Route Removed</h1>
          <p className="mt-2 text-sm text-muted-foreground">Redirecting to dashboard...</p>
        </div>
      </div>
    </Layout>
  );
}
