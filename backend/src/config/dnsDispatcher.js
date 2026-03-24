const dns = require("dns");
const { Agent, setGlobalDispatcher } = require("undici");

function configureDnsAndDispatcher() {
  dns.setDefaultResultOrder("ipv4first");

  const resolver = new dns.Resolver();
  resolver.setServers(["8.8.8.8", "8.8.4.4", "1.1.1.1"]);

  setGlobalDispatcher(
    new Agent({
      connect: {
        lookup: (hostname, _opts, callback) => {
          resolver.resolve4(hostname, (error, addresses) => {
            if (error) return callback(error);
            callback(
              null,
              addresses.map((address) => ({ address, family: 4 }))
            );
          });
        },
      },
    })
  );
}

module.exports = { configureDnsAndDispatcher };
